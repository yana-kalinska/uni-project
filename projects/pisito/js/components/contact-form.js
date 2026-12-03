class ContactForm extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <section class="contact">
        <div>
          <h2>Contactar</h2>
          <p id="contact-demo">Formulario de demostración. Usa datos ficticios para probarlo.</p>
          <p>
            Marta particular: Llamar al
            <a href="tel:+34612345678">+34 612 34 56 78</a>
          </p>
        </div>

        <form method="post" aria-describedby="contact-demo">
          <div>
            <label for="nombre">Nombre</label>
            <input type="text" id="nombre" name="nombre" placeholder="Ana García" maxlength="100" required />
          </div>
          <div>
            <label for="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="ana@example.com"
              maxlength="254"
              required
            />
          </div>
          <div>
            <label for="telefono-principal">Tu teléfono</label>
            <input
              type="tel"
              id="telefono-principal"
              name="telefono-principal"
              placeholder="+34123456789"
              maxlength="30"
              required
            />
          </div>
          <div>
            <label for="motivo">Motivo</label>
            <select name="motivo" id="motivo">
              <option value="default" disabled selected>Selecciona una opción</option>
              <option value="visita">Quiero visitarlo</option>
              <option value="pregunta">Tengo una pregunta</option>
              <option value="otro">Otro</option>
            </select>
          </div>
          <div>
            <label for="date">¿Cuándo?</label>
            <input type="date" name="date" id="date" />
          </div>

          <fieldset>
            <legend>¿Cómo prefieres que te contactemos?</legend>
            <input type="radio" name="radio" id="radio" />
            <label for="radio">Teléfono</label>
            <input type="radio" name="radio" id="radio2" />
            <label for="radio2">Correo</label>
          </fieldset>

          <div>
            <label for="mensaje">Mensaje</label>
            <textarea name="mensaje" id="mensaje" placeholder="Tu mensaje" maxlength="2000"></textarea>
          </div>

          <input type="submit" value="Probar formulario" />
          <p role="status"></p>
        </form>
      </section>
    `;

    const form = this.querySelector("form");
    const status = form.querySelector('[role="status"]');
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      status.textContent = "Prueba completada. Los datos se quedan en este formulario.";
    });
    form.addEventListener("input", () => {
      status.textContent = "";
    });
  }
}

customElements.define("contact-form", ContactForm);
