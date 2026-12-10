(function () {
  function text(value) {
    return String(value || '').trim();
  }

  function statusEl(form) {
    var id = form.getAttribute('data-status');
    return id ? document.getElementById(id) : form.querySelector('[data-lead-status]');
  }

  function validate(data) {
    if (!text(data.organizationName) || text(data.organizationName).length < 2) {
      return 'Enter an organization or business name.';
    }
    if (!text(data.contactName) || text(data.contactName).length < 2) {
      return 'Enter your name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text(data.email))) {
      return 'Enter a valid email address.';
    }
    if (!text(data.message) || text(data.message).length < 8) {
      return 'Add a short message (at least a few words).';
    }
    if (data.phone && text(data.phone).length > 0 && text(data.phone).replace(/\D/g, '').length < 8) {
      return 'Phone looks incomplete. Leave it blank or enter a fuller number.';
    }
    return '';
  }

  function fingerprint(data) {
    return [text(data.email).toLowerCase(), text(data.message).toLowerCase()].join('|');
  }

  document.querySelectorAll('form[data-sf-lead]').forEach(function (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var note = statusEl(form);
      var data = Object.fromEntries(new FormData(form).entries());
      data.kind = data.kind || 'CLIENT';
      var source = form.getAttribute('data-source') || 'WEBSITE';
      data.message = '[' + source + '] ' + text(data.message);

      var err = validate(data);
      if (err) {
        if (note) note.textContent = err;
        return;
      }

      var key = 'sf.lead.' + fingerprint(data);
      try {
        if (sessionStorage.getItem(key) === '1') {
          if (note) note.textContent = 'This enquiry was already sent in this browser session.';
          return;
        }
      } catch (e) {}

      if (note) note.textContent = 'Sending…';
      var btn = form.querySelector('[type="submit"]');
      if (btn) btn.disabled = true;

      fetch('/api/v1/public/directory/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          kind: data.kind,
          organizationName: text(data.organizationName),
          contactName: text(data.contactName),
          email: text(data.email),
          phone: text(data.phone) || null,
          message: data.message
        })
      })
        .then(function (res) {
          if (!res.ok) throw new Error('status');
          try {
            sessionStorage.setItem(key, '1');
          } catch (e) {}
          form.reset();
          if (note) note.textContent = 'Received. This stores an enquiry for the SugamFlow team — it does not create a login or a CRM duplicate automatically.';
        })
        .catch(function () {
          if (note) {
            note.textContent =
              'Could not save online. Email career@sugamflow.com or WhatsApp +91 8800706662 instead.';
          }
        })
        .finally(function () {
          if (btn) btn.disabled = false;
        });
    });
  });

  document.querySelectorAll('[data-copy-template]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = document.querySelector(btn.getAttribute('data-copy-template'));
      if (!target) return;
      var value = target.value || target.textContent || '';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(function () {
          btn.textContent = 'Copied';
          setTimeout(function () {
            btn.textContent = btn.getAttribute('data-label') || 'Copy';
          }, 1600);
        });
      }
    });
  });
})();
