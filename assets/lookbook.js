(() => {

  document
    .querySelectorAll('.lookbook variant-selects, .lookbook variant-radios')
    .forEach(picker => {

      const originalChange = picker.onVariantChange;

      picker.onVariantChange = function (event) {
        originalChange?.call(this, event);

        setTimeout(updateLookbookItem.bind(this), 100);
      };
    });


  function updateLookbookItem() {
    let variant = this.currentVariant;

    // fallback 
    if (!variant) {
      const data = this.querySelector('script[type="application/json"]');
      if (!data) return;

      const variants = JSON.parse(data.textContent);

      const selected = [...this.querySelectorAll('select, input:checked')]
        .map(el => el.value);

      variant = variants.find(v =>
        v.options.every((opt, i) => opt === selected[i])
      );
    }

    if (!variant) return;

    const item = this.closest('[data-lookbook-item]');
    const priceBox = item?.querySelector('[data-lookbook-price]');
    const input = item?.querySelector('input[name="id"]');

    input && (input.value = variant.id);

    fetch(`${this.dataset.url}?variant=${variant.id}`)
      .then(r => r.text())
      .then(html => {
        const doc = new DOMParser().parseFromString(html, 'text/html');

        const price =
          doc.querySelector('.price--large') ||
          doc.querySelector('.price') ||
          doc.querySelector('[id^="price-"]');

        if (price && priceBox) {
          priceBox.innerHTML = price.innerHTML;
        }
      })
      .catch(console.error);
  }

})();