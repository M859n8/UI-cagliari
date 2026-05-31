function scanPageForm() {
  // we select all the input types
  const inputs = document.querySelectorAll(
    'input[type="text"], input[type="email"], input[type="tel"], input[type="number"], textarea'
  );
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
      valueToFill: "",
    });
  });

  return dynamicTable;
}

// Lancement automatique au chargement de la page
// window.addEventListener("load", () => {
//   // On met un tout petit délai (0.5 seconde) pour être SÛR que le formulaire est affiché
//   setTimeout(() => {
//     const result = scanPageForm();
//     console.log("=== TABLEAU DYNAMIQUE DETECTÉ PAR L'EXTENSION ===");
//     console.log(result);
//   }, 500);
// });

// Function to process dynamicTable data
async function buildPayload(scrapedFields, clipboardText) {
  const fields = scrapedFields.map((field) => ({
    label: field.labelForIA,
  }));

  return {
    clipboardText,
    fields,
  };
}

// Function to send data to the backend
async function callAI(scrapedFields, clipboardText) {
  const payload = await buildPayload(scrapedFields, clipboardText);
  console.log("Payload sent to backend:", payload);

  const response = await fetch("http://localhost:3000/parse", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  return await response.json();
}

// Normalization function to ensure consistent key matching
function normalize(text) {
  return text.toLowerCase().trim();
}
// Function to merge AI results back into the scraped fields
function mergeAIResult(scrapedFields, aiResult) {
  const normalizedResult = {};

  Object.entries(aiResult).forEach(([key, value]) => {
    normalizedResult[normalize(key)] = value;
  });

  return scrapedFields.map((field) => ({
    ...field,

    valueToFill: normalizedResult[normalize(field.labelForIA)] || "",
  }));
}
// Function to fill the form fields with the values provided by the AI
function fillForm(fields) {
  console.log("Filling form with values:", fields);
  fields.forEach((field) => {
    if (!field.valueToFill) return;

    const input = document.querySelector(field.targetField);

    if (!input) return;

    input.value = field.valueToFill;

    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

// Listen for paste events on the document
document.addEventListener("paste", async (event) => {
  try {
    const fields = scanPageForm();

    if (fields.length === 0) {
      console.log("No form detected.");
      return;
    }

    const confirmed = confirm(
      `Detected ${fields.length} form fields. Autofill using clipboard data?`
    );

    if (!confirmed) {
      return;
    }

    console.log("Detected fields:", fields);

    const clipboardText = event.clipboardData.getData("text");

    const aiResult = await callAI(fields, clipboardText);

    console.log("AI response:", aiResult);

    const fieldsWithValues = mergeAIResult(fields, aiResult);

    console.log("Fields after merge:", fieldsWithValues);

    fillForm(fieldsWithValues);

    console.log("Form filled successfully.");
  } catch (error) {
    console.error("Autofill failed:", error);

    alert("An error occurred while autofilling the form.");
  }
});
