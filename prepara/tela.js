// Mantém a tela e o fragmento ao escolher a versão do Stitch.
(() => {
  const mobile = matchMedia('(max-width: 900px)').matches;
  const path = location.pathname.replace(/(-m)?\.html$/, mobile ? '-m.html' : '.html');
  if (path !== location.pathname) location.replace(path + location.search + location.hash);
})();
