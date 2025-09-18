// Comprehensive Calorie Calculator (vanilla JS)
// Implements Mifflin-St Jeor BMR calculation, TDEE, and macronutrient breakdown

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("calorie-form");
  const ageInput = document.getElementById("age");
  const sexInput = document.getElementById("sex");
  const heightInput = document.getElementById("height");
  const weightInput = document.getElementById("weight");
  const activityInput = document.getElementById("activity");
  const resultCard = document.getElementById("result-card");
  const errorMessage = document.getElementById("form-error");
  const yearEl = document.getElementById("year");

  // Result elements
  const bmrValue = document.getElementById("bmr-value");
  const tdeeValue = document.getElementById("tdee-value");
  const weightLossMild = document.getElementById("weight-loss-mild");
  const weightLossAggressive = document.getElementById("weight-loss-aggressive");
  const weightGain = document.getElementById("weight-gain");
  const proteinGrams = document.getElementById("protein-grams");
  const carbsGrams = document.getElementById("carbs-grams");
  const fatsGrams = document.getElementById("fats-grams");

  // Save and share buttons
  const saveButton = document.getElementById("save-results");
  const shareButton = document.getElementById("share-results");

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Activity level descriptions for better UX
  const activityLevels = {
    1.2: "Sedentary (little or no exercise)",
    1.375: "Lightly active (1-3 days/week)",
    1.55: "Moderately active (3-5 days/week)",
    1.725: "Very active (6-7 days/week)",
    1.9: "Super active (athlete, twice daily)"
  };

  function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove("hidden");
  }

  function clearError() {
    errorMessage.textContent = "";
    errorMessage.classList.add("hidden");
  }

  function triggerFadeIn(element) {
    element.classList.remove("fade-in");
    // Force reflow so the animation restarts every time
    void element.offsetWidth;
    element.classList.add("fade-in");
  }

  function validateInputs(age, sex, height, weight, activity) {
    if (Number.isNaN(age) || age < 13 || age > 120) {
      showError("Age must be between 13 and 120 years.");
      return false;
    }

    if (!sex || (sex !== "male" && sex !== "female")) {
      showError("Please select your sex.");
      return false;
    }

    if (Number.isNaN(height) || height < 100 || height > 250) {
      showError("Height must be between 100 cm and 250 cm.");
      return false;
    }

    if (Number.isNaN(weight) || weight < 30 || weight > 250) {
      showError("Weight must be between 30 kg and 250 kg.");
      return false;
    }

    if (Number.isNaN(activity) || activity < 1.2 || activity > 1.9) {
      showError("Please select a valid activity level.");
      return false;
    }

    return true;
  }

  function calculateBMR(age, sex, height, weight) {
    // Mifflin-St Jeor Equation
    if (sex === "male") {
      return 10 * weight + 6.25 * height - 5 * age + 5;
    } else {
      return 10 * weight + 6.25 * height - 5 * age - 161;
    }
  }

  function calculateTDEE(bmr, activityLevel) {
    return bmr * activityLevel;
  }

  function calculateMacronutrients(tdee) {
    // 40/30/30 split: Protein 40%, Carbs 30%, Fats 30%
    const proteinCalories = tdee * 0.3; // 30% for protein
    const carbCalories = tdee * 0.4;    // 40% for carbs
    const fatCalories = tdee * 0.3;     // 30% for fats

    return {
      protein: Math.round(proteinCalories / 4), // 4 calories per gram
      carbs: Math.round(carbCalories / 4),      // 4 calories per gram
      fats: Math.round(fatCalories / 9)         // 9 calories per gram
    };
  }

  function formatNumber(num) {
    return Math.round(num).toLocaleString();
  }

  function updateResults(bmr, tdee, macros) {
    // Update BMR
    bmrValue.textContent = `${formatNumber(bmr)} kcal/day`;

    // Update TDEE
    tdeeValue.textContent = `${formatNumber(tdee)} kcal/day`;

    // Update calorie goals
    const mildLoss = Math.round(tdee - 250);
    const aggressiveLoss = Math.round(tdee - 500);
    const gainMin = Math.round(tdee + 250);
    const gainMax = Math.round(tdee + 500);

    weightLossMild.textContent = `${formatNumber(mildLoss)} kcal/day`;
    weightLossAggressive.textContent = `${formatNumber(aggressiveLoss)} kcal/day`;
    weightGain.textContent = `${formatNumber(gainMin)}-${formatNumber(gainMax)} kcal/day`;

    // Update macronutrients
    proteinGrams.textContent = `${macros.protein}g`;
    carbsGrams.textContent = `${macros.carbs}g`;
    fatsGrams.textContent = `${macros.fats}g`;

    // Update macronutrient calories
    const proteinCalories = macros.protein * 4;
    const carbCalories = macros.carbs * 4;
    const fatCalories = macros.fats * 9;

    // Find and update the calorie displays for macros
    const proteinCalEl = proteinGrams.parentElement.querySelector('.text-xs.text-slate-500');
    const carbsCalEl = carbsGrams.parentElement.querySelector('.text-xs.text-slate-500');
    const fatsCalEl = fatsGrams.parentElement.querySelector('.text-xs.text-slate-500');

    if (proteinCalEl) proteinCalEl.textContent = `${proteinCalories} kcal`;
    if (carbsCalEl) carbsCalEl.textContent = `${carbCalories} kcal`;
    if (fatsCalEl) fatsCalEl.textContent = `${fatCalories} kcal`;

    // Show results
    resultCard.classList.remove("hidden");
    triggerFadeIn(resultCard);
  }

  function saveResults(bmr, tdee, macros, userData) {
    const results = {
      timestamp: new Date().toISOString(),
      userData: userData,
      bmr: bmr,
      tdee: tdee,
      calorieGoals: {
        maintain: tdee,
        mildLoss: tdee - 250,
        aggressiveLoss: tdee - 500,
        gainMin: tdee + 250,
        gainMax: tdee + 500
      },
      macros: macros
    };

    // Save to localStorage
    const savedResults = JSON.parse(localStorage.getItem('calorieResults') || '[]');
    savedResults.unshift(results);
    
    // Keep only last 10 results
    if (savedResults.length > 10) {
      savedResults.splice(10);
    }
    
    localStorage.setItem('calorieResults', JSON.stringify(savedResults));

    // Show success message
    const originalText = saveButton.textContent;
    saveButton.textContent = "✅ Saved!";
    saveButton.style.backgroundColor = "#10b981";
    
    setTimeout(() => {
      saveButton.textContent = originalText;
      saveButton.style.backgroundColor = "";
    }, 2000);
  }

  function shareResults(bmr, tdee, userData) {
    const text = `My daily calorie needs:\n• BMR: ${formatNumber(bmr)} kcal/day\n• TDEE: ${formatNumber(tdee)} kcal/day\n• Weight Loss (Mild): ${formatNumber(tdee - 250)} kcal/day\n• Weight Loss (Aggressive): ${formatNumber(tdee - 500)} kcal/day\n• Weight Gain: ${formatNumber(tdee + 250)}-${formatNumber(tdee + 500)} kcal/day\n\nCalculated with Health Gauge Calorie Calculator`;
    
    if (navigator.share) {
      navigator.share({
        title: 'My Calorie Calculator Results',
        text: text
      });
    } else {
      // Fallback to clipboard
      navigator.clipboard.writeText(text).then(() => {
        const originalText = shareButton.textContent;
        shareButton.textContent = "📋 Copied!";
        shareButton.style.backgroundColor = "#10b981";
        
        setTimeout(() => {
          shareButton.textContent = originalText;
          shareButton.style.backgroundColor = "";
        }, 2000);
      });
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearError();

    const age = parseFloat(ageInput.value);
    const sex = sexInput.value;
    const height = parseFloat(heightInput.value);
    const weight = parseFloat(weightInput.value);
    const activity = parseFloat(activityInput.value);

    if (!validateInputs(age, sex, height, weight, activity)) {
      return;
    }

    // Calculate BMR using Mifflin-St Jeor equation
    const bmr = calculateBMR(age, sex, height, weight);
    
    // Calculate TDEE
    const tdee = calculateTDEE(bmr, activity);
    
    // Calculate macronutrients
    const macros = calculateMacronutrients(tdee);

    // Update the UI
    updateResults(bmr, tdee, macros);

    // Store user data for save/share functions
    const userData = { age, sex, height, weight, activity };
    
    // Add event listeners for save and share buttons
    saveButton.onclick = () => saveResults(bmr, tdee, macros, userData);
    shareButton.onclick = () => shareResults(bmr, tdee, userData);
  });

  // Clear errors when user starts typing
  [ageInput, sexInput, heightInput, weightInput, activityInput].forEach((input) => {
    input.addEventListener("input", () => {
      if (!errorMessage.classList.contains("hidden")) {
        clearError();
      }
    });
  });

  // Add some helpful tooltips or hints
  activityInput.addEventListener("change", () => {
    const selectedValue = parseFloat(activityInput.value);
    if (selectedValue) {
      const description = activityLevels[selectedValue];
      // You could add a tooltip or update help text here
      console.log(`Selected: ${description}`);
    }
  });
});