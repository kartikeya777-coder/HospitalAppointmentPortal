(function () {
  var form = document.getElementById('appt-form');
  var summary = document.getElementById('error-summary');
  var success = document.getElementById('success');
  var dateInput = document.getElementById('date');

  // Block past dates
  var t = new Date();
  dateInput.min = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');

  var rules = [
    { id: 'fullname', msg: 'Enter your full name.', ok: function (el) { return el.value.trim().length >= 2; } },
    { id: 'email', msg: 'Enter a valid email address, for example name@example.com.', ok: function (el) { return el.validity.valid && el.value.trim() !== ''; } },
    { id: 'phone', msg: 'Enter a 10-digit phone number using numbers only.', ok: function (el) { return /^[0-9]{10}$/.test(el.value); } },
    { id: 'date', msg: 'Choose an appointment date that is today or later.', ok: function (el) { return el.value !== '' && el.value >= el.min; } },
    { id: 'doctor', msg: 'Select a doctor.', ok: function (el) { return el.value !== ''; } },
    { id: 'consent', msg: 'Confirm that you agree to be contacted.', ok: function (el) { return el.checked; } }
  ];

  function setError(el, errId, msg) {
    document.getElementById(errId).textContent = msg;
    if (msg) { el.setAttribute('aria-invalid', 'true'); } else { el.removeAttribute('aria-invalid'); }
  }

  function validate() {
    var problems = [];
    rules.forEach(function (r) {
      var el = document.getElementById(r.id);
      var bad = !r.ok(el);
      setError(el, r.id + '-err', bad ? r.msg : '');
      if (bad) problems.push({ id: r.id, msg: r.msg });
    });
    var checked = form.querySelector('input[name="time"]:checked');
    var firstRadio = form.querySelector('input[name="time"]');
    document.getElementById('time-err').textContent = checked ? '' : 'Choose a preferred time.';
    if (!checked) problems.push({ id: firstRadio.id || 'time-morning', msg: 'Choose a preferred time.' });
    problems.sort(function (a, b) {
      return (document.getElementById(a.id).compareDocumentPosition(document.getElementById(b.id)) & 4) ? -1 : 1;
    });
    return problems;
  }

  form.querySelector('input[name="time"]').id = 'time-morning';

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    success.hidden = true;
    var problems = validate();
    if (problems.length) {
      var n = problems.length;
      summary.innerHTML = '<h3>There ' + (n === 1 ? 'is 1 problem' : 'are ' + n + ' problems') + ' with your form</h3><ul>' +
        problems.map(function (p) { return '<li><a href="#' + p.id + '">' + p.msg + '</a></li>'; }).join('') + '</ul>';
      summary.hidden = false;
      summary.focus();
      return;
    }
    summary.hidden = true;
    summary.innerHTML = '';
    success.textContent = 'Thank you. Your appointment request has been received. We will contact you to confirm.';
    success.hidden = false;
    form.reset();
  });

  // Clear an error as soon as the field becomes valid
  form.addEventListener('input', function (e) {
    var r = rules.filter(function (x) { return x.id === e.target.id; })[0];
    if (r && e.target.getAttribute('aria-invalid') === 'true' && r.ok(e.target)) setError(e.target, r.id + '-err', '');
  });
})();