// GrowthArxx — animation system (vanilla, performant)
(function(){
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Page enter
  requestAnimationFrame(function(){ document.body.classList.add("entered"); });

  // Page transition veil on internal links
  document.querySelectorAll('a[href$=".html"]').forEach(function(a){
    a.addEventListener("click", function(e){
      var href = a.getAttribute("href");
      if(!href || a.target === "_blank" || reduced) return;
      e.preventDefault();
      var veil = document.querySelector(".page-veil");
      if(veil){ veil.style.transform = "translateY(0)"; }
      setTimeout(function(){ window.location.href = href; }, 420);
    });
  });

  // Loader
  var loader = document.getElementById("loader");
  var count = document.getElementById("loaderCount");
  if(loader){
    var n = 0;
    var iv = setInterval(function(){
      n += Math.ceil(Math.random()*16);
      if(n >= 100){ n = 100; clearInterval(iv);
        setTimeout(function(){ loader.classList.add("done"); }, 180);
      }
      if(count) count.textContent = n + "%";
    }, 70);
  }

  // Header state + scroll progress + parallax orbs
  var header = document.querySelector(".site-header");
  var prog = document.querySelector(".scroll-progress");
  var orbs = document.querySelectorAll(".orb");
  var ticking = false;
  function onScroll(){
    var y = window.scrollY;
    if(header) header.classList.toggle("scrolled", y > 24);
    if(prog){
      var h = document.documentElement.scrollHeight - innerHeight;
      prog.style.width = (h > 0 ? (y/h)*100 : 0) + "%";
    }
    if(!reduced){
      orbs.forEach(function(o, i){
        o.style.transform = "translateY(" + (y * (i ? .12 : .22)) + "px)";
      });
    }
    ticking = false;
  }
  addEventListener("scroll", function(){ if(!ticking){ ticking = true; requestAnimationFrame(onScroll); } }, {passive:true});
  onScroll();

  // Mobile overlay menu
  var btn = document.getElementById("menuBtn");
  var overlay = document.getElementById("overlayMenu");
  if(btn && overlay){
    btn.addEventListener("click", function(){
      var open = overlay.classList.toggle("open");
      btn.classList.toggle("open", open);
      document.body.style.overflow = open ? "hidden" : "";
    });
    overlay.querySelectorAll("a").forEach(function(a){
      a.addEventListener("click", function(){ overlay.classList.remove("open"); document.body.style.overflow=""; });
    });
  }

  // Scroll reveals
  var rvEls = document.querySelectorAll(".rv");
  if("IntersectionObserver" in window && !reduced){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting){
          var d = en.target.getAttribute("data-delay");
          if(d) en.target.style.transitionDelay = d + "ms";
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, {threshold: .12, rootMargin: "0px 0px -40px 0px"});
    rvEls.forEach(function(el){ io.observe(el); });
  } else {
    rvEls.forEach(function(el){ el.classList.add("in"); });
  }

  // Animated counters
  var counters = document.querySelectorAll("[data-count]");
  function animateCount(el){
    var target = parseFloat(el.getAttribute("data-count"));
    var decimals = (el.getAttribute("data-count").split(".")[1] || "").length;
    var suffix = el.getAttribute("data-suffix") || "";
    var start = null, dur = 1600;
    function frame(ts){
      if(!start) start = ts;
      var p = Math.min((ts - start)/dur, 1);
      var eased = 1 - Math.pow(1-p, 4);
      el.textContent = (target*eased).toFixed(decimals) + suffix;
      if(p < 1) requestAnimationFrame(frame);
    }
    if(reduced){ el.textContent = target.toFixed(decimals) + suffix; return; }
    requestAnimationFrame(frame);
  }
  if("IntersectionObserver" in window){
    var cio = new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if(en.isIntersecting){ animateCount(en.target); cio.unobserve(en.target); } });
    }, {threshold:.4});
    counters.forEach(function(c){ cio.observe(c); });
  } else { counters.forEach(animateCount); }

  // Card spotlight + tilt, magnetic buttons, custom cursor (fine pointers only)
  if(matchMedia("(hover:hover) and (pointer:fine)").matches && !reduced){
    document.querySelectorAll(".card, .work-card").forEach(function(card){
      card.addEventListener("mousemove", function(e){
        var r = card.getBoundingClientRect();
        var x = e.clientX - r.left, y = e.clientY - r.top;
        card.style.setProperty("--mx", (x/r.width*100) + "%");
        card.style.setProperty("--my", (y/r.height*100) + "%");
        if(card.classList.contains("card")){
          var rX = ((y/r.height) - .5) * -5, rY = ((x/r.width) - .5) * 5;
          card.style.transform = "perspective(800px) rotateX(" + rX + "deg) rotateY(" + rY + "deg) translateY(-3px)";
        }
      });
      card.addEventListener("mouseleave", function(){ card.style.transform = ""; });
    });

    document.querySelectorAll(".btn, .header-cta").forEach(function(b){
      b.addEventListener("mousemove", function(e){
        var r = b.getBoundingClientRect();
        var x = e.clientX - r.left - r.width/2, y = e.clientY - r.top - r.height/2;
        b.style.transform = "translate(" + x*.22 + "px," + y*.28 + "px)";
      });
      b.addEventListener("mouseleave", function(){ b.style.transform = ""; });
    });

    var dot = document.createElement("div"); dot.className = "cursor-dot";
    var ring = document.createElement("div"); ring.className = "cursor-ring";
    document.body.appendChild(dot); document.body.appendChild(ring);
    var mx = -100, my = -100, gx = -100, gy = -100;
    addEventListener("mousemove", function(e){ mx = e.clientX; my = e.clientY; dot.style.left = mx+"px"; dot.style.top = my+"px"; });
    (function loop(){
      gx += (mx - gx) * .16; gy += (my - gy) * .16;
      ring.style.left = gx+"px"; ring.style.top = gy+"px";
      requestAnimationFrame(loop);
    })();
    document.querySelectorAll("a, button, .chip, .card, .work-card").forEach(function(el){
      el.addEventListener("mouseenter", function(){ ring.classList.add("hovering"); });
      el.addEventListener("mouseleave", function(){ ring.classList.remove("hovering"); });
    });
  }

  // Footer year
  var yr = document.getElementById("year");
  if(yr) yr.textContent = new Date().getFullYear();
})();
