function scanPageForm() {
   // we select all the input types
  const inputs = document.querySelectorAll('input[type="text"], input[type="email"], input[type="tel"], input[type="number"], textarea');
  const dynamicTable = [];

  inputs.forEach((input) => {
    let label = "";
    
    // we are looking for the name of the label
    if (input.id) {
      const officialLabel = document.querySelector(`label[for="${input.id}"]`);
      if (officialLabel) label = officialLabel.innerText;
    }
    
    // Plan de secours si pas de label officiel
    if (!label) {
      label = input.placeholder || input.name || "Unknown";
    }

    // 3. On crée un identifiant CSS pour retrouver la case plus tard
    const selector = input.id ? `#${input.id}` : `input[name="${input.name}"]`;

    // 4. On ajoute les infos vitales dans notre tableau
    dynamicTable.push({
      targetField: selector,
      labelForIA: label.trim(),
      valueToFill: ""
    });
  });

  return dynamicTable;
}

// Lancement automatique au chargement de la page
window.addEventListener("load", () => {
  // On met un tout petit délai (0.5 seconde) pour être SÛR que le formulaire est affiché
  setTimeout(() => {
    const result = scanPageForm();
    console.log("=== TABLEAU DYNAMIQUE DETECTÉ PAR L'EXTENSION ===");
    console.log(result);
  }, 500);
});