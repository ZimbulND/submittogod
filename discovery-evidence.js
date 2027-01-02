/* Introductory verification of the existing AEV site pages.
 * No canonical text changes, external requests, or personal data.
 */
(function () {
  'use strict';
  var cache = new Map();
  var page = function (path) {
    if (!cache.has(path)) {
      var request = fetch(path, { credentials: 'same-origin' })
        .then(function (response) {
          if (!response.ok) throw new Error('Source unavailable');
          return response.text();
        })
        .then(function (source) {
          return new DOMParser().parseFromString(source, 'text/html');
        })
        .catch(function (error) {
          cache.delete(path);
          throw error;
        });
      cache.set(path, request);
    }
    return cache.get(path);
  };
  function assert(condition) {
    if (!condition) throw new Error('The source did not match the expected observation');
  }
  function sequence(first, last) {
    return Array.from({ length: last - first + 1 }, function (_, i) { return first + i; });
  }
  function sameNumbers(actual, expected) {
    return actual.length === expected.length && actual.every(function (n, i) { return n === expected[i]; });
  }
  function chapterNumbers(doc) {
    return Array.from(doc.querySelectorAll('table tr')).map(function (row) {
      var cells = row.querySelectorAll('td');
      var link = row.querySelector('a[href]');
      if (!cells.length || !/^\d+$/.test(cells[0].textContent.trim())) return null;
      // Netlify's pretty URLs rewrite links to /sura-NNN; raw files use sura-NNN.html.
      assert(link);
      var match = /^\/?sura-(\d{3})(?:\.html)?$/.exec(link.getAttribute('href'));
      assert(match);
      assert(Number(match[1]) === Number(cells[0].textContent.trim()));
      return Number(match[1]);
    }).filter(function (n) { return n !== null; });
  }
  function verseRows(doc) {
    return Array.from(doc.querySelectorAll('div.verse')).map(function (row) {
      return row.textContent.replace(/\s+/g, ' ').trim();
    });
  }
  function numberedVerses(doc) {
    return verseRows(doc).map(function (text) {
      var match = /^(\d+)\.\s/.exec(text);
      return match ? Number(match[1]) : null;
    }).filter(function (n) { return n !== null; });
  }
  var basmalah = /^In the name of GOD, Most Gracious, Most Merciful[.*]?$/i;
  var checks = {
    chapters: async function () {
      var numbers = chapterNumbers(await page('quran-chapters.html'));
      assert(sameNumbers(numbers, sequence(1, 114)));
      return numbers.length + ' suras in order. ' + numbers.length + ' ÷ 19 = ' + (numbers.length / 19) + '. Remainder: 0.';
    },
    basmalah: async function () {
      var words = document.querySelector('.arabic').textContent.trim().split(/\s+/);
      var lengths = words.map(function (word) {
        return Array.from(word.normalize('NFC')).filter(function (letter) { return /\p{Letter}/u.test(letter); }).length;
      });
      var sum = lengths.reduce(function (a, b) { return a + b; }, 0);
      assert(sameNumbers(lengths, [3, 4, 6, 6]) && sum === 19);
      return lengths.join(' + ') + ' = ' + sum + '. Remainder when divided by 19: 0.';
    },
    embryo: async function () {
      var docs = await Promise.all([page('sura-096.html'), page('quran-chapters.html')]);
      var numbers = numberedVerses(docs[0]);
      var chapters = chapterNumbers(docs[1]);
      assert(sameNumbers(numbers, sequence(1, 19)));
      assert(sameNumbers(chapters, sequence(1, 114)));
      var span = chapters.filter(function (n) { return n >= 96; }).length;
      assert(span === 19);
      return numbers.length + ' numbered verses; ' + span + ' suras from 96 through 114, inclusive.';
    },
    missing: async function () {
      var docs = await Promise.all([page('sura-009.html'), page('sura-027.html'), page('quran-chapters.html')]);
      var nine = verseRows(docs[0]), twentySeven = verseRows(docs[1]);
      var chapters = chapterNumbers(docs[2]);
      assert(/^1\.\s/.test(nine[0]) && !basmalah.test(nine[0]));
      assert(basmalah.test(twentySeven[0]) && /^1\.\s/.test(twentySeven[1]));
      assert(twentySeven.some(function (text) {
        return /^30\.\s/.test(text) && /In the name of GOD, Most Gracious, Most Merciful/i.test(text);
      }));
      assert(sameNumbers(chapters, sequence(1, 114)));
      var span = chapters.filter(function (n) { return n >= 9 && n <= 27; }).length;
      assert(span === 19);
      return 'Sura 9 has no opening Basmalah; Sura 27 has its opening Basmalah and the phrase in 27:30. Inclusive span: ' + span + ' suras.';
    }
  };
  document.querySelectorAll('button[data-verify]').forEach(function (button) {
    var key = button.dataset.verify;
    var result = document.getElementById('result-' + key);
    if (!result || !checks[key]) return;
    button.hidden = false;
    button.addEventListener('click', async function () {
      button.disabled = true;
      result.removeAttribute('data-state');
      result.textContent = 'Checking…';
      try {
        result.textContent = await checks[key]();
        result.dataset.state = 'success';
      } catch (error) {
        result.dataset.state = 'failure';
        result.textContent = 'Unable to verify automatically: ' + error.message + '. Inspect the linked source directly, or try again.';
      } finally {
        button.disabled = false;
      }
    });
  });
})();
