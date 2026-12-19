(function () {
  var KEY = "smartcommerce-theme";
  var root = document.documentElement;
  var btn = document.getElementById("theme-toggle");
  if (!btn) return;

  function apply(theme) {
    root.setAttribute("data-theme", theme);
  }

  function saved() {
    try {
      return localStorage.getItem(KEY);
    } catch (e) {
      return null;
    }
  }

  apply(root.getAttribute("data-theme") || "light");

  btn.addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    apply(next);
    try {
      localStorage.setItem(KEY, next);
    } catch (e) {}
  });

  // Follow device changes until the user picks a theme themselves
  matchMedia("(prefers-color-scheme: dark)").addEventListener(
    "change",
    function (e) {
      if (!saved()) apply(e.matches ? "dark" : "light");
    },
  );
})();
