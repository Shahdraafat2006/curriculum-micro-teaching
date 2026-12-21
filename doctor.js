/* Dr Naglaa Platform — doctor-only subject switching.
   Load AFTER script.js:  <script src="script.js" defer></script><script src="doctor.js" defer></script>
   NOTE: front-end only. This hides the switch from students; it is not real security. */
(() => {
  'use strict';

  const DOCTOR_PASSWORD = 'change-me-123'; // غيّري كلمة المرور هنا
  const SUBJECTS = {                        // لازم نفس مفاتيح SUBJECTS في script.js
    curriculum: 'Curriculum and their organization (المستوى الأول)',
    micro: 'Micro Teaching (المستوى الثاني)',
  };

  const $ = (s, r = document) => r.querySelector(s);
  const area = (n) => { try { return window[n]; } catch { return null; } };
  const LS = area('localStorage'), SS = area('sessionStorage');
  const isDoctor = () => { try { return SS && SS.getItem('dn_doctor') === '1'; } catch { return false; } };
  const chosen = () => { try { const v = JSON.parse(LS.getItem('dn_subject')); return SUBJECTS[v] ? v : ''; } catch { return ''; } };

  const css = `
.doc-box{margin:8px 0 12px;padding:12px;border-radius:18px;background:var(--surface-solid);border:2px solid var(--line)}
.doc-box label{display:block;font-size:.8rem;font-weight:700;color:var(--ink-2);margin-bottom:6px}
.doc-box select{width:100%;min-height:44px;border-radius:999px;border:2px solid var(--line);background:var(--surface);color:var(--ink);padding:6px 12px;font:inherit}
.doc-row{display:flex;justify-content:center;margin-top:10px}
.subj-chip.static{cursor:default}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function askPassword() {
    let dlg = $('#docDlg');
    if (!dlg) {
      document.body.insertAdjacentHTML('beforeend',
        `<dialog id="docDlg"><form class="dialog-body" id="docForm" novalidate>
          <h2>دخول الدكتورة</h2>
          <div class="field"><label for="docPw">كلمة المرور</label>
            <input id="docPw" type="password" autocomplete="current-password">
            <div class="error" id="docErr" aria-live="polite"></div></div>
          <div class="dialog-actions"><button class="btn" type="submit">دخول</button>
            <button class="btn ghost" type="button" id="docCancel">إلغاء</button></div>
        </form></dialog>`);
      dlg = $('#docDlg');
      const modal = typeof dlg.showModal === 'function';
      if (!modal) dlg.classList.add('dlg-fallback');
      dlg._open = () => (modal ? dlg.showModal() : dlg.setAttribute('open', ''));
      dlg._close = () => (modal ? dlg.close() : dlg.removeAttribute('open'));
      $('#docCancel').addEventListener('click', () => dlg._close());
      $('#docForm').addEventListener('submit', (e) => {
        e.preventDefault();
        if ($('#docPw').value === DOCTOR_PASSWORD) {
          try { SS.setItem('dn_doctor', '1'); } catch { /* ignore */ }
          location.href = 'subjects.html';
        } else { $('#docErr').textContent = 'كلمة المرور غير صحيحة.'; }
      });
    }
    $('#docPw').value = ''; $('#docErr').textContent = '';
    dlg._open(); $('#docPw').focus();
  }
  const exitDoctor = () => { try { SS.removeItem('dn_doctor'); } catch { /* ignore */ } location.reload(); };

  const run = () => {
    const page = (document.body.dataset || {}).page;
    if (page === 'login') return;
    const doctor = isDoctor();

    /* ---------- doctor welcome ---------- */
    if (doctor) {
      const hi = $('#subjHi'); if (hi) hi.textContent = 'أهلًا بحضرتك يا دكتورة نجلاء';
      const sub = $('.subj-main .sub'); if (sub) sub.textContent = 'وضع الدكتورة مفعّل: اختاري المادة اللي عايزة تدخلي عليها، وتقدري تبدّليها في أي وقت من القائمة الجانبية.';
      const hh = $('#heroHi'); if (hh) hh.textContent = 'أهلًا بحضرتك يا دكتورة نجلاء';
    }

    /* ---------- students: subject is locked once chosen ---------- */
    if (!doctor) {
      if (page === 'subjects' && chosen()) { location.replace('home.html'); return; }
      const w = $('.subj-main .sub');
      if (w) w.textContent = 'أهلًا بك في منصة أ.د نجلاء خفاجي التعليمية. اختر مادتك للدخول، وبعد الاختيار تتثبّت المادة وتبديلها من صلاحية الدكتورة فقط.';
      const chip = $('.subj-chip');
      if (chip) {
        const d = document.createElement('div');
        d.className = 'subj-chip static';
        d.innerHTML = chip.innerHTML.replace(/<em>[\s\S]*?<\/em>/, '');
        chip.replaceWith(d);
      }
      const tag = $('.subj-tag');
      if (tag) { const s = document.createElement('span'); s.className = tag.className; s.dir = 'ltr'; s.textContent = tag.textContent; tag.replaceWith(s); }
    }

    /* ---------- sidebar pages ---------- */
    const sb = $('#sidebar');
    if (sb) {
      const anchor = $('.side-art', sb) || $('.side-user', sb);
      if (doctor) {
        const cur = chosen();
        anchor.insertAdjacentHTML('beforebegin',
          `<div class="doc-box"><label for="docSubj">تبديل المادة (الدكتورة فقط)</label>
            <select id="docSubj">${Object.entries(SUBJECTS).map(([k, v]) => `<option value="${k}"${k === cur ? ' selected' : ''}>${v}</option>`).join('')}</select>
            <div class="doc-row"><button class="link-btn" id="docOut" type="button">خروج من وضع الدكتورة</button></div></div>`);
        $('#docSubj').addEventListener('change', (e) => {
          try { LS.setItem('dn_subject', JSON.stringify(e.target.value)); } catch { /* ignore */ }
          location.href = 'home.html';
        });
        $('#docOut').addEventListener('click', exitDoctor);
      } else {
        anchor.insertAdjacentHTML('beforebegin', '<div class="doc-row"><button class="link-btn" id="docIn" type="button">دخول الدكتورة</button></div>');
        $('#docIn').addEventListener('click', askPassword);
      }
    }

    /* ---------- welcome page ---------- */
    if (page === 'subjects') {
      const out = $('#subjOut');
      if (out) {
        (out.closest('p') || out).insertAdjacentHTML('afterend', doctor
          ? '<div class="doc-row"><button class="link-btn" id="docOut" type="button">وضع الدكتورة مفعّل · خروج</button></div>'
          : '<div class="doc-row"><button class="link-btn" id="docIn" type="button">دخول الدكتورة</button></div>');
        $('#docIn')?.addEventListener('click', askPassword);
        $('#docOut')?.addEventListener('click', exitDoctor);
      }
    }
  };
  // runs after script.js has finished building the page
  if (document.readyState === 'complete') run(); else window.addEventListener('load', run);
})();
