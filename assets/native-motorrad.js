(function(){
  /* Werkschau: Kacheln beim ersten Einblick ruhig einblenden. Ohne JavaScript
     oder mit reduzierter Bewegung stehen sie sofort da. Die Vergrößerung
     übernimmt site-lightbox.js, die Hero-Bilder steuert HeroMotion.astro. */
  var grid = document.getElementById('poGrid');
  if(!grid || !('IntersectionObserver' in window)) return;
  if(matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  if(grid.getBoundingClientRect().top < window.innerHeight) return;

  var tiles = Array.prototype.slice.call(grid.querySelectorAll('.po-tile'));
  grid.classList.add('js-reveal');
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      if(!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      io.unobserve(entry.target);
    });
  }, { rootMargin:'0px 0px -6% 0px' });
  tiles.forEach(function(tile){ io.observe(tile); });
})();
