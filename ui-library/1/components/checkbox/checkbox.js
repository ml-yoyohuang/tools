// dt-checkbox — indeterminate from markup + "select all" parents.
// Markup: <input class="dt-checkbox-input" data-indeterminate> · parent: data-controls="<name of child inputs>"
// API: get(el).checked · .indeterminate     Event: dt-change { checked, indeterminate }

const instances = new WeakMap();

export class DtCheckbox {
  constructor(el) {
    this.el = el;
    this.input = el.querySelector('.dt-checkbox-input');
    if (this.input.hasAttribute('data-indeterminate')) this.input.indeterminate = true;

    const name = this.input.dataset.controls;
    if (name) {
      const scope = el.closest('form, fieldset, [data-dt-scope]') || document;
      this.children = () => [...scope.querySelectorAll(`.dt-checkbox-input[name="${CSS.escape(name)}"]`)];
      this.input.addEventListener('change', () => {
        for (const c of this.children()) if (!c.disabled) c.checked = this.input.checked;
        this.emit();
      });
      scope.addEventListener('change', (e) => {
        if (e.target !== this.input && this.children().includes(e.target)) this.syncParent();
      });
      this.syncParent();
    } else {
      this.input.addEventListener('change', () => this.emit());
    }
  }

  syncParent() {
    const kids = this.children();
    const on = kids.filter((c) => c.checked).length;
    this.input.checked = on === kids.length && on > 0;
    this.input.indeterminate = on > 0 && on < kids.length;
    this.emit();
  }

  get checked() { return this.input.checked; }
  set checked(v) { this.input.checked = v; this.input.indeterminate = false; this.emit(); }
  get indeterminate() { return this.input.indeterminate; }
  set indeterminate(v) { this.input.indeterminate = v; this.emit(); }

  emit() {
    this.el.dispatchEvent(new CustomEvent('dt-change', {
      bubbles: true, detail: { checked: this.input.checked, indeterminate: this.input.indeterminate },
    }));
  }
}

export function upgrade(root = document) {
  for (const el of root.querySelectorAll('.dt-checkbox')) {
    if (!instances.has(el) && el.querySelector('.dt-checkbox-input')) instances.set(el, new DtCheckbox(el));
  }
}

export const get = (el) => instances.get(el);
