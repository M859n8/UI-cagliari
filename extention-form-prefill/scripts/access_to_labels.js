function scanPageForm() {
  // we select all the input types
  const inputs = document.querySelectorAll(
    'input:not([type="button"]):not([type="submit"]):not([type="hidden"]):not([type="checkbox"]):not([type="radio"]), textarea, select'
  );

  const dynamicTable = [];

  inputs.forEach((input) => {
    let label = "";

    // we are looking for the name of the label
    if (input.id) {
      const officialLabel = document.querySelector(`label[for="${input.id}"]`);
      if (officialLabel) label = officialLabel.innerText;
    }
    if (!label) {
      label = input.placeholder || input.name || "Unknown";
    }
    
    
    const selector = input.id ? `#${input.id}` : `[name="${input.name}"]`;

   
    let possibleChoices = [];
    if (input.tagName.toLowerCase() === 'select') {
      possibleChoices = Array.from(input.options).map(opt => opt.value).filter(val => val !== "");
    }

    dynamicTable.push({
      targetField: selector,
      labelForIA: label.trim(),
      choices: possibleChoices, 
      valueToFill: "",
    });
  });

  const radios = document.querySelectorAll('input[type="radio"]');
  const radioGroups = {};

  radios.forEach((radio) => {
    if (!radioGroups[radio.name]) {
      radioGroups[radio.name] = {
        targetField: `[name="${radio.name}"]`,
        labelForIA: radio.name, 
        choices: [],
        valueToFill: "",
        isRadio: true
      };
    }
 
    radioGroups[radio.name].choices.push(radio.value);
  });

 
  Object.values(radioGroups).forEach(group => dynamicTable.push(group));

  return dynamicTable;
}


// Function to process dynamicTable data
async function buildPayload(scrapedFields, clipboardText) {
  const fields = scrapedFields.map((field) => ({
    label: field.labelForIA,
    // if it is a drop down we add this to the prompt
    ...(field.choices.length > 0 && { choices: field.choices })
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

// Function to read aloud the filled values
function speakSummary(fields) {
  let textToSpeak = "Form filled successfully. Check the following informations before submitting";

  for (const field of fields) {
    const label = field.labelForIA;
    let value = field.valueToFill;

    if (!value || value.trim() === "") {
      value = "nothing";
    } else {
      value = value.toString().replace(/\d/g, '$& ');
    }
   
    textToSpeak += `${label}: ${value}, `;
  }

  const voice = new SpeechSynthesisUtterance(textToSpeak);
  voice.lang = "en-US";
  
  window.speechSynthesis.speak(voice);
}

// Function to fill the form fields with the values provided by the AI
function fillForm(fields) {
  console.log("Filling form with values:", fields);
  
  fields.forEach((field) => {
    if (!field.valueToFill) return;

  
    if (field.isRadio) {
      const groupRadios = document.querySelectorAll(`input[type="radio"][name="${field.labelForIA}"]`);
      
      groupRadios.forEach(radio => {
        if (radio.value.toLowerCase() === field.valueToFill.toLowerCase()) {
          radio.checked = true; 
          radio.click();       
          radio.dispatchEvent(new Event("change", { bubbles: true })); 
        }
      });
    }
   
    else {
      const input = document.querySelector(field.targetField);
      if (!input) return;

      input.value = field.valueToFill;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
    }
  });
}

// Listen for paste events on the document
document.addEventListener("paste", async (event) => {
  try {
    const fields = scanPageForm();
    console.log(fields);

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

    speakSummary(fieldsWithValues);

    console.log("Form filled successfully.");
  } catch (error) {
    console.error("Autofill failed:", error);

    alert("An error occurred while autofilling the form.");
  }
});