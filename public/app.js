(() => {
  const socket = window.io ? io() : null;
  socket?.on("low-stock", item => {
    const notice = document.createElement("div");
    notice.className = "notice error";
    notice.textContent = `Low stock alert: ${item.name} has ${item.stock} left.`;
    document.querySelector(".wrap")?.prepend(notice);
  });
  const lines = document.getElementById("bill-lines");
  document.getElementById("add-line")?.addEventListener("click", () => {
    const first = lines.querySelector(".bill-line");
    const clone = first.cloneNode(true);
    clone.querySelector("select").selectedIndex = 0;
    clone.querySelector("input").value = 1;
    lines.append(clone);
  });
  lines?.addEventListener("click", e => {
    if (e.target.classList.contains("remove") && lines.querySelectorAll(".bill-line").length > 1) e.target.closest(".bill-line").remove();
  });
})();
