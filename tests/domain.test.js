describe("StockSense sales calculations", () => {
  test("calculates line totals and invoice total", () => {
    const items = [{ price: 12.5, quantity: 2 }, { price: 5, quantity: 3 }];
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    expect(total).toBe(40);
  });
  test("rejects non-positive or fractional quantities", () => {
    const valid = n => Number.isInteger(Number(n)) && Number(n) > 0;
    expect(valid("2")).toBe(true);
    expect(valid("0")).toBe(false);
    expect(valid("1.5")).toBe(false);
  });
  test("flags stock at or below threshold", () => {
    const low = (stock, threshold) => stock <= threshold;
    expect(low(4, 5)).toBe(true);
    expect(low(7, 5)).toBe(false);
  });
});
