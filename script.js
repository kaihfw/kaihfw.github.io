/* kaihfw.github.io  站点脚本：菜单 / 时钟 / 阅读进度 / 目录高亮 */
(function () {
  "use strict";

  /* 移动端菜单 */
  var burger = document.querySelector(".burger");
  var links = document.querySelector(".nav-links");
  if (burger && links) {
    burger.addEventListener("click", function () {
      links.classList.toggle("open");
    });
  }

  /* 开区看板时钟 */
  var clock = document.getElementById("clock");
  if (clock) {
    var pad = function (n) { return n < 10 ? "0" + n : "" + n; };
    var tick = function () {
      var d = new Date();
      clock.textContent =
        pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds());
    };
    tick();
    setInterval(tick, 1000);
  }

  /* 阅读进度条 */
  if (document.body.classList.contains("page-article")) {
    var bar = document.createElement("div");
    bar.style.cssText =
      "position:fixed;top:0;left:0;height:2px;width:0;z-index:99;" +
      "background:linear-gradient(90deg,#33e6d6,#7a6bff,#ff6b9a);" +
      "transition:width .1s linear;box-shadow:0 0 12px rgba(122,107,255,.9)";
    document.body.appendChild(bar);
    window.addEventListener("scroll", function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + "%";
    }, { passive: true });
  }

  /* 目录高亮 */
  var tocLinks = document.querySelectorAll(".toc a");
  if (tocLinks.length) {
    var heads = [];
    tocLinks.forEach(function (a) {
      var id = a.getAttribute("href").slice(1);
      var el = document.getElementById(id);
      if (el) heads.push({ el: el, a: a });
    });
    window.addEventListener("scroll", function () {
      var y = window.scrollY + 120, cur = null;
      heads.forEach(function (h) {
        if (h.el.offsetTop <= y) cur = h;
      });
      tocLinks.forEach(function (a) { a.style.color = ""; a.style.borderColor = ""; });
      if (cur) { cur.a.style.color = "#33e6d6"; cur.a.style.borderColor = "#33e6d6"; }
    }, { passive: true });
  }

  /* 列表页筛选 */
  var filter = document.getElementById("filter");
  if (filter) {
    var items = [].slice.call(document.querySelectorAll("[data-cat]"));
    filter.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-f]");
      if (!b) return;
      filter.querySelectorAll("button").forEach(function (x) {
        x.classList.remove("on");
      });
      b.classList.add("on");
      var want = b.getAttribute("data-f");
      items.forEach(function (it) {
        it.style.display = want === "all" || it.getAttribute("data-cat") === want ? "" : "none";
      });
    });
  }
})();
/* ==========================================================
   开区排期：按真实日期自动生成
   与页面静态直出的排版一致，日期跨天后自动滚动到新一天
   ========================================================== */
(function () {
  "use strict";
  var VER  = ["复古176","微变180","冰雪单职","合击","中变","超变","复古180","打金","迷失","英雄合击"];
  var NM   = ["龙吟","苍月","雷霆","赤月","沙城","幻境","战神","寒霜","烈焰","星海","孤城","焚天","幽月","天罡","锦绣","凌霄"];
  var SLOT = ["09:00","10:30","13:00","15:30","17:30","19:00","20:00","20:30","21:00","22:00"];
  var WEEK = ["周日","周一","周二","周三","周四","周五","周六"];

  function zoneList(now) {
    var base = new Date(2026, 0, 1);
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var day = Math.floor((today - base) / 86400000);
    if (day < 0) day = 0;
    var cur = now.getHours() * 60 + now.getMinutes();
    var out = [];
    for (var i = 0; i < SLOT.length; i++) {
      var ver  = VER[(day + i * 3) % VER.length];
      var nm   = NM[(day * 5 + i * 2) % NM.length];
      var zone = ((day * 3 + i * 7) % 30) + 1;
      var t    = SLOT[i];
      var tm   = parseInt(t.slice(0, 2), 10) * 60 + parseInt(t.slice(3), 10);
      var st   = tm <= cur ? "已开区" : (tm - cur <= 120 ? "倒计时" : "待开放");
      out.push({
        name: nm + zone + "区",
        ver: ver,
        time: t,
        status: st,
        hot: ((day * 7 + i) % 4) === 0
      });
    }
    return out;
  }

  function rowHtml(r) {
    return '<div class="srv-row"><span class="sn"><i' + (r.hot ? ' class="hot"' : "") + '></i>' +
      r.name + '</span><span class="vv">' + r.ver + '</span><span class="tt">' + r.time +
      '</span><span>' + r.status + '</span><a class="go" href="fabu.html">开区详情</a></div>';
  }

  function boardHtml(r, i) {
    var no = i < 9 ? "0" + (i + 1) : "" + (i + 1);
    return '<a class="board-row" href="fabu.html"><span class="no">' + no + '</span>' +
      '<span class="nm">' + r.name + '</span><span class="ver">' + r.ver +
      '</span><span class="tm">' + r.time + '</span></a>';
  }

  function paint() {
    var now = new Date();
    var list = zoneList(now);
    var rows = document.getElementById("srv-rows");
    if (rows) {
      var h = "";
      for (var i = 0; i < list.length; i++) h += rowHtml(list[i]);
      rows.innerHTML = h;
    }
    var board = document.getElementById("board-rows");
    if (board) {
      var b = "";
      for (var j = 0; j < 6 && j < list.length; j++) b += boardHtml(list[j], j);
      board.innerHTML = b;
    }
    var lbl = document.getElementById("srv-date");
    if (lbl) lbl.textContent = (now.getMonth() + 1) + "月" + now.getDate() + "日 " + WEEK[now.getDay()];
  }

  if (document.getElementById("srv-rows") || document.getElementById("board-rows")) {
    paint();
    setInterval(paint, 60000);
  }
})();
