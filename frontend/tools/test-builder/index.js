// Builder local: permite ejecutar el comando de la guía del curso
//   ng test --watch=false --code-coverage
// En Angular 22 el builder oficial (@angular/build:unit-test, Vitest) llama a esa opción "coverage";
// aquí se traduce codeCoverage -> coverage y se ejecuta el builder oficial con el mismo contexto.
// schema.json es el esquema oficial de unit-test con la propiedad codeCoverage añadida.
const { createBuilder } = require('@angular-devkit/architect');
const { executeUnitTestBuilder } = require('@angular/build');

const vacio = (v) =>
  (Array.isArray(v) && v.length === 0) ||
  (v && typeof v === 'object' && !Array.isArray(v) &&
    Object.values(v).every((x) => vacio(x)));

module.exports = createBuilder((options, context) => {
  const { codeCoverage, ...rest } = options;
  if (codeCoverage !== undefined) {
    rest.coverage = codeCoverage;
  }
  // Los valores por defecto vacíos ([] / {}) que añade la validación del esquema local
  // se eliminan para que el builder oficial aplique sus propios valores por defecto.
  for (const clave of Object.keys(rest)) {
    if (vacio(rest[clave])) delete rest[clave];
  }
  return executeUnitTestBuilder(rest, context);
});
