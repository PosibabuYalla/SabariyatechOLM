function inrFormat(amount) {
  if (amount == null) return "₹0";
  return "₹" + Number(amount).toLocaleString("en-IN");
}
module.exports = { inrFormat };
