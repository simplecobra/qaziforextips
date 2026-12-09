/* Qazi Forex Tips: "Embed this live rate" + "Cite this page" boxes.
   Reads data-* from #qft-share: data-w (gold|silver|nisab|dollar), data-title, data-url. */
(function () {
  var box = document.getElementById('qft-share');
  if (!box) return;
  var w = box.getAttribute('data-w') || 'gold';
  var title = box.getAttribute('data-title') || document.title;
  var url = box.getAttribute('data-url') || location.href.split('#')[0].split('?')[0];
  var SITE = 'https://qaziforextips.com/';
  var heights = { gold: 290, silver: 290, nisab: 290, dollar: 290 };
  var ANCHOR = { gold: 'gold rate in Pakistan', silver: 'silver rate in Pakistan', nisab: 'zakat nisab rate in Pakistan', dollar: 'dollar rate in Pakistan' };
  var $ = function (id) { return document.getElementById(id); };

  function code(theme) {
    var src = SITE + 'embed/rates.html?w=' + w + (theme === 'dark' ? '&theme=dark' : '');
    return '<iframe src="' + src + '" width="100%" height="' + heights[w] + '" style="border:0;max-width:420px" loading="lazy" title="' + title + '"></iframe>\n' +
      '<p style="font:12px Arial,sans-serif;margin:4px 0 0">Live <a href="' + url + '">' + ANCHOR[w] + '</a> by Qazi Forex Tips</p>';
  }
  function update() {
    var th = $('qsTheme').value;
    if ($('qsKind')) w = $('qsKind').value;
    $('qsCode').value = code(th);
    $('qsFrame').src = SITE + 'embed/rates.html?w=' + w + (th === 'dark' ? '&theme=dark' : '');
  }
  function copy(id, btn) {
    var el = $(id), txt = el.value !== undefined ? el.value : el.textContent;
    var done = function () { var t = btn.textContent; btn.textContent = 'Copied ✓'; setTimeout(function () { btn.textContent = t; }, 1600); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(done, function () { el.select && el.select(); });
    } else if (el.select) { el.select(); try { document.execCommand('copy'); done(); } catch (e) {} }
  }

  var d = new Date();
  var M = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  var today = d.getDate() + ' ' + M[d.getMonth()] + ' ' + d.getFullYear();
  var apa = 'Abdul Basit, Q. (' + d.getFullYear() + '). ' + title + '. Qazi Forex Tips. Retrieved ' + M[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear() + ', from ' + url;
  var mla = 'Abdul Basit, Qazi. "' + title + '." Qazi Forex Tips, ' + today + ', ' + url + '.';
  var html = '<a href="' + url + '">' + title + '</a> (Qazi Forex Tips, ' + today + ')';
  $('qsApa').textContent = apa;
  $('qsMla').textContent = mla;
  $('qsHtml').value = html;

  $('qsTheme').addEventListener('change', update);
  if ($('qsKind')) $('qsKind').addEventListener('change', update);
  box.addEventListener('click', function (e) {
    var b = e.target.closest('[data-copy]');
    if (b) copy(b.getAttribute('data-copy'), b);
  });
  update();
})();
