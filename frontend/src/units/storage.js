const isCartItem = (product) =>
  typeof product?.name === "string" &&
  Number.isSafeInteger(product.id) &&
  product.id > 0 &&
  Number.isSafeInteger(product.amount) &&
  product.amount > 0 &&
  Number.isFinite(product.price) &&
  product.price >= 0 &&
  (product.description == null || typeof product.description === "string") &&
  (product.image == null || typeof product.image === "string");

const getProductsInCart = () => {
  let savedCart;
  try {
    savedCart = localStorage.getItem("cart");
  } catch {
    return [];
  }

  if (savedCart === null) return [];

  try {
    const cart = JSON.parse(savedCart);
    if (Array.isArray(cart) && cart.every(isCartItem)) return cart;
  } catch {
    // Malformed JSON follows the same recovery path as an invalid cart.
  }

  try {
    localStorage.removeItem("cart");
  } catch {
    // The cart can still render when the browser blocks storage changes.
  }
  return [];
};

const getTotalPrice = (cart = getProductsInCart()) => {
  return cart.reduce((total, product) => total + product.amount * product.price, 0);
};

const isProductInCart = (product, cart = getProductsInCart()) => {
  return cart.some((item) => item.id === product.id);
};

const applyCartAmountToProduct = (product) => {
  const cart = getProductsInCart();

  if (!isProductInCart(product, cart)) {
    return { ...product, amount: 0 };
  }

  const productInCart = cart.find((item) => item.id === product.id);
  return { ...product, amount: productInCart.amount };
};

const getCartQuantities = () => {
  const cart = getProductsInCart();
  return cart.reduce((total, product) => total + product.amount, 0);
};

const addProductToCart = (product) => {
  try {
    const cart = getProductsInCart();
    cart.push(product);
    localStorage.setItem("cart", JSON.stringify(cart));
  } catch (error) {
    console.error(
      "An error occurred while adding the product to the cart:",
      error
    );
  }
};

const updateProductInCart = (product) => {
  try {
    const cart = getProductsInCart();

    if (!isProductInCart(product, cart)) {
      console.log(`There is no product in the cart with id: ${product.id}`);
      return;
    }

    const updatedCart = cart.map((item) =>
      item.id === product.id ? product : item
    );
    localStorage.setItem("cart", JSON.stringify(updatedCart));
  } catch (error) {
    console.error(
      "An error occurred while updating the product in the cart:",
      error
    );
  }
};

const deleteProductInCart = (product) => {
  try {
    const cart = getProductsInCart();

    if (!isProductInCart(product, cart)) {
      console.log(`There is no product in the cart with id: ${product.id}`);
      return;
    }

    const updatedCart = cart.filter((item) => item.id !== product.id);
    localStorage.setItem("cart", JSON.stringify(updatedCart));
  } catch (error) {
    console.error(
      "An error occurred while deleting the product in the cart:",
      error
    );
  }
};

const deleteToken = () => {
  try {
    localStorage.removeItem("token");
  } catch (error) {
    console.error("An error occurred while log out:", error);
  }
};

export {
  isProductInCart,
  applyCartAmountToProduct,
  getProductsInCart,
  getCartQuantities,
  addProductToCart,
  updateProductInCart,
  deleteProductInCart,
  getTotalPrice,
  deleteToken,
};
