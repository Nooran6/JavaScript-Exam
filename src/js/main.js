const THEMEALDB_API_BASE_URL = "https://www.themealdb.com/api/json/v1/1";

const USDA_API_KEY = "PXKAnWLkDqiutPW7dg6huymFZZszwfJ6HNCQ13dQ";
const USDA_API_BASE_URL = "https://api.nal.usda.gov/fdc/v1";

const OPENFOODFACTS_API_BASE_URL = "https://world.openfoodfacts.org";

const STORAGE_KEYS = {
  DAILY_LOG: "nutriplan_daily_log",
};

const NUTRIENT_IDS = {
  CALORIES: 1008,
  PROTEIN: 1003,
  FAT: 1004,
  CARBS: 1005,
  FIBER: 1079,
  SUGAR: 2000,
  SATURATED_FAT: 1258,
  CHOLESTEROL: 1253,
  SODIUM: 1093,
  POTASSIUM: 1092,
  CALCIUM: 1087,
  IRON: 1089,
  VITAMIN_A: 1106,
  VITAMIN_C: 1162,
  VITAMIN_D: 1114,
  VITAMIN_B6: 1175,
  VITAMIN_B12: 1178,
  FOLATE: 1177,
  MAGNESIUM: 1090,
  ZINC: 1095,
};

const MealAPIService = {
  // Search meals by name
  async searchMealsByName(mealName) {
    try {
      const response = await fetch(
        `${THEMEALDB_API_BASE_URL}/search.php?s=${encodeURIComponent(mealName)}`,
      );
      const data = await response.json();
      return data.meals || [];
    } catch (error) {
      console.error("Error searching meals by name:", error);
      return [];
    }
  },

  // Filter meals by ingredient
  async filterMealsByIngredient(ingredient) {
    try {
      const response = await fetch(
        `${THEMEALDB_API_BASE_URL}/filter.php?i=${encodeURIComponent(
          ingredient,
        )}`,
      );
      const data = await response.json();
      return data.meals || [];
    } catch (error) {
      console.error("Error filtering meals by ingredient:", error);
      return [];
    }
  },

  // Filter meals by category
  async filterMealsByCategory(category) {
    try {
      const response = await fetch(
        `${THEMEALDB_API_BASE_URL}/filter.php?c=${encodeURIComponent(category)}`,
      );
      const data = await response.json();
      return data.meals || [];
    } catch (error) {
      console.error("Error filtering meals by category:", error);
      return [];
    }
  },

  // Filter meals by area/cuisine
  async filterMealsByArea(area) {
    try {
      const response = await fetch(
        `${THEMEALDB_API_BASE_URL}/filter.php?a=${encodeURIComponent(area)}`,
      );
      const data = await response.json();
      return data.meals || [];
    } catch (error) {
      console.error("Error filtering meals by area:", error);
      return [];
    }
  },

  // Get all meal categories
  async getAllCategories() {
    try {
      const response = await fetch(`${THEMEALDB_API_BASE_URL}/categories.php`);
      const data = await response.json();
      return data.categories || [];
    } catch (error) {
      console.error("Error fetching categories:", error);
      return [];
    }
  },

  // Get category list
  async getCategoryList() {
    try {
      const response = await fetch(`${THEMEALDB_API_BASE_URL}/list.php?c=list`);
      const data = await response.json();
      return data.meals || [];
    } catch (error) {
      console.error("Error fetching category list:", error);
      return [];
    }
  },

  // Get area/cuisine list
  async getAreaList() {
    try {
      const response = await fetch(`${THEMEALDB_API_BASE_URL}/list.php?a=list`);
      const data = await response.json();
      return data.meals || [];
    } catch (error) {
      console.error("Error fetching area list:", error);
      return [];
    }
  },

  // Get ingredient list
  async getIngredientList() {
    try {
      const response = await fetch(`${THEMEALDB_API_BASE_URL}/list.php?i=list`);
      const data = await response.json();
      return data.meals || [];
    } catch (error) {
      console.error("Error fetching ingredient list:", error);
      return [];
    }
  },

  // Get detailed meal information by ID
  async getMealById(mealId) {
    try {
      const response = await fetch(
        `${THEMEALDB_API_BASE_URL}/lookup.php?i=${mealId}`,
      );
      const data = await response.json();
      return data.meals ? data.meals[0] : null;
    } catch (error) {
      console.error("Error fetching meal by ID:", error);
      return null;
    }
  },

  // Extract structured ingredient list from meal data
  extractIngredients(mealData) {
    const ingredients = [];

    for (let i = 1; i <= 20; i++) {
      const ingredient = mealData[`strIngredient${i}`];
      const measure = mealData[`strMeasure${i}`];

      if (ingredient && ingredient.trim()) {
        ingredients.push({
          ingredient: ingredient.trim(),
          measure: measure ? measure.trim() : "",
        });
      }
    }

    return ingredients;
  },

  // Parse cooking instructions from string to array of steps
  parseInstructions(instructions) {
    if (!instructions) return [];

    return instructions
      .split(/(?:\r\n|\r|\n)+/)
      .map((step) => step.trim())
      .filter((step) => step.length > 0)
      .map((step) => step.replace(/^\d+[\.\)]\s*/, ""));
  },
};

const nutritionDataCache = new Map();

const NutritionAPIService = {
  async searchFoods(query, limit = 5) {
    const cacheKey = `search_${query.toLowerCase()}`;

    if (nutritionDataCache.has(cacheKey)) {
      return nutritionDataCache.get(cacheKey);
    }

    try {
      const response = await fetch(
        `${USDA_API_BASE_URL}/foods/search?api_key=${USDA_API_KEY}&query=${encodeURIComponent(
          query,
        )}&pageSize=${limit}&dataType=Foundation,SR Legacy`,
      );

      if (!response.ok) {
        throw new Error(`USDA API error: ${response.status}`);
      }

      const data = await response.json();
      const results = data.foods || [];

      nutritionDataCache.set(cacheKey, results);

      return results;
    } catch (error) {
      console.error("Error searching USDA foods:", error);
      return [];
    }
  },

  async getFoodDetails(foodId) {
    const cacheKey = `food_${foodId}`;

    if (nutritionDataCache.has(cacheKey)) {
      return nutritionDataCache.get(cacheKey);
    }

    try {
      const response = await fetch(
        `${USDA_API_BASE_URL}/food/${foodId}?api_key=${USDA_API_KEY}`,
      );

      if (!response.ok) {
        throw new Error(`USDA API error: ${response.status}`);
      }

      const data = await response.json();
      nutritionDataCache.set(cacheKey, data);

      return data;
    } catch (error) {
      console.error("Error fetching food details:", error);
      return null;
    }
  },

  extractNutrientValue(foodData, nutrientId) {
    if (!foodData || !foodData.foodNutrients) return 0;

    const nutrient = foodData.foodNutrients.find(
      (item) =>
        item.nutrientId === nutrientId || item.nutrient?.id === nutrientId,
    );

    return nutrient?.amount || nutrient?.value || 0;
  },

  parseIngredient(ingredientString) {
    const lowercasedIngredient = ingredientString.toLowerCase().trim();

    const patterns = [
      // Format: "500g flour"
      /^(\d+(?:\.\d+)?)\s*(kg|g|grams?|oz|ounces?|lb|lbs?|pounds?)\s+(.+)/i,
      // Format: "2 cups milk"
      /^(\d+(?:\.\d+)?)\s*(cups?|tbsp|tablespoons?|tsp|teaspoons?|ml|l|liters?)\s+(.+)/i,
      // Format: "2 large eggs"
      /^(\d+(?:\.\d+)?)\s*(large|medium|small|whole)?\s*(.+)/i,
      // Format: "1/2 onion"
      /^(\d+(?:\/\d+)?)\s+(.+)/i,
    ];

    for (const pattern of patterns) {
      const match = lowercasedIngredient.match(pattern);

      if (match) {
        let quantity = parseFloat(match[1]) || 1;
        let unit = match[2] || "piece";
        let foodName = match[3] || match[2];

        if (match[1].includes("/")) {
          const [numerator, denominator] = match[1].split("/");
          quantity = parseFloat(numerator) / parseFloat(denominator);
        }

        return {
          quantity: quantity,
          unit: unit,
          foodName: foodName.trim(),
        };
      }
    }

    return {
      quantity: 1,
      unit: "piece",
      foodName: lowercasedIngredient,
    };
  },

  convertToGrams(amount, unit, foodName) {
    const lowerUnit = unit.toLowerCase();

    const weightConversions = {
      g: 1,
      gram: 1,
      grams: 1,
      kg: 1000,
      oz: 28.35,
      ounce: 28.35,
      ounces: 28.35,
      lb: 453.6,
      lbs: 453.6,
      pound: 453.6,
      pounds: 453.6,
    };

    if (weightConversions[lowerUnit]) {
      return amount * weightConversions[lowerUnit];
    }

    const volumeConversions = {
      cup: 240,
      cups: 240,
      tbsp: 15,
      tablespoon: 15,
      tablespoons: 15,
      tsp: 5,
      teaspoon: 5,
      teaspoons: 5,
      ml: 1,
      l: 1000,
      liter: 1000,
      liters: 1000,
    };

    if (volumeConversions[lowerUnit]) {
      return amount * volumeConversions[lowerUnit];
    }

    const commonFoodWeights = {
      egg: 50,
      eggs: 50,
      banana: 120,
      apple: 180,
      orange: 130,
      tomato: 150,
      onion: 110,
      garlic: 4,
      clove: 4,
      potato: 150,
      carrot: 60,
      "chicken breast": 175,
      "chicken thigh": 125,
      "salmon fillet": 175,
      steak: 225,
    };

    for (const [food, weight] of Object.entries(commonFoodWeights)) {
      if (foodName.includes(food)) {
        return amount * weight;
      }
    }

    return amount * 100;
  },

  async analyzeRecipe(recipeName, ingredientStrings) {
    console.log(`Analyzing nutrition for: ${recipeName}`);

    const nutritionTotals = {
      calories: 0,
      protein: 0,
      fat: 0,
      carbs: 0,
      fiber: 0,
      sugar: 0,
      saturatedFat: 0,
      cholesterol: 0,
      sodium: 0,
      potassium: 0,
      calcium: 0,
      iron: 0,
      vitaminA: 0,
      vitaminC: 0,
      vitaminD: 0,
    };

    const ingredientAnalysis = [];

    // Analyze each ingredient
    for (const ingredientString of ingredientStrings) {
      try {
        const parsedIngredient = this.parseIngredient(ingredientString);
        const grams = this.convertToGrams(
          parsedIngredient.quantity,
          parsedIngredient.unit,
          parsedIngredient.foodName,
        );

        // Search for the food in USDA database
        const foodResults = await this.searchFoods(
          parsedIngredient.foodName,
          1,
        );

        if (foodResults.length > 0) {
          const foodData = foodResults[0];
          const multiplier = grams / 100; // Convert per 100g to actual amount

          // Store ingredient analysis
          const ingredientData = {
            text: ingredientString,
            food: foodData.description,
            grams: Math.round(grams),
            calories: Math.round(
              this.extractNutrientValue(foodData, NUTRIENT_IDS.CALORIES) *
                multiplier,
            ),
            protein:
              Math.round(
                this.extractNutrientValue(foodData, NUTRIENT_IDS.PROTEIN) *
                  multiplier *
                  10,
              ) / 10,
            fat:
              Math.round(
                this.extractNutrientValue(foodData, NUTRIENT_IDS.FAT) *
                  multiplier *
                  10,
              ) / 10,
            carbs:
              Math.round(
                this.extractNutrientValue(foodData, NUTRIENT_IDS.CARBS) *
                  multiplier *
                  10,
              ) / 10,
          };

          // Accumulate totals
          nutritionTotals.calories +=
            this.extractNutrientValue(foodData, NUTRIENT_IDS.CALORIES) *
            multiplier;
          nutritionTotals.protein +=
            this.extractNutrientValue(foodData, NUTRIENT_IDS.PROTEIN) *
            multiplier;
          nutritionTotals.fat +=
            this.extractNutrientValue(foodData, NUTRIENT_IDS.FAT) * multiplier;
          nutritionTotals.carbs +=
            this.extractNutrientValue(foodData, NUTRIENT_IDS.CARBS) *
            multiplier;
          nutritionTotals.fiber +=
            this.extractNutrientValue(foodData, NUTRIENT_IDS.FIBER) *
            multiplier;
          nutritionTotals.sugar +=
            this.extractNutrientValue(foodData, NUTRIENT_IDS.SUGAR) *
            multiplier;
          nutritionTotals.saturatedFat +=
            this.extractNutrientValue(foodData, NUTRIENT_IDS.SATURATED_FAT) *
            multiplier;
          nutritionTotals.cholesterol +=
            this.extractNutrientValue(foodData, NUTRIENT_IDS.CHOLESTEROL) *
            multiplier;
          nutritionTotals.sodium +=
            this.extractNutrientValue(foodData, NUTRIENT_IDS.SODIUM) *
            multiplier;
          nutritionTotals.potassium +=
            this.extractNutrientValue(foodData, NUTRIENT_IDS.POTASSIUM) *
            multiplier;
          nutritionTotals.calcium +=
            this.extractNutrientValue(foodData, NUTRIENT_IDS.CALCIUM) *
            multiplier;
          nutritionTotals.iron +=
            this.extractNutrientValue(foodData, NUTRIENT_IDS.IRON) * multiplier;
          nutritionTotals.vitaminA +=
            this.extractNutrientValue(foodData, NUTRIENT_IDS.VITAMIN_A) *
            multiplier;
          nutritionTotals.vitaminC +=
            this.extractNutrientValue(foodData, NUTRIENT_IDS.VITAMIN_C) *
            multiplier;
          nutritionTotals.vitaminD +=
            this.extractNutrientValue(foodData, NUTRIENT_IDS.VITAMIN_D) *
            multiplier;

          ingredientAnalysis.push(ingredientData);
        } else {
          ingredientAnalysis.push({
            text: ingredientString,
            food: parsedIngredient.foodName,
            grams: Math.round(grams),
            calories: Math.round(grams * 1.5),
            protein: 0,
            fat: 0,
            carbs: 0,
            notFound: true,
          });

          nutritionTotals.calories += grams * 1.5;
        }
      } catch (error) {
        console.error(`Error analyzing ingredient: ${ingredientString}`, error);
      }
    }

    // Standard daily values for percentage calculations
    const dailyValues = {
      calories: 2000,
      fat: 65,
      saturatedFat: 20,
      carbs: 300,
      fiber: 25,
      protein: 50,
      cholesterol: 300,
      sodium: 2400,
      calcium: 1000,
      iron: 18,
      vitaminA: 900,
      vitaminC: 90,
      vitaminD: 20,
    };

    // Default servings
    const servings = 4;

    return {
      uri: `usda://nutrition/${Date.now()}`,
      yield: servings,
      calories: Math.round(nutritionTotals.calories),
      totalWeight: ingredientAnalysis.reduce(
        (sum, item) => sum + item.grams,
        0,
      ),
      dietLabels: this.generateDietLabels(ingredientStrings),
      healthLabels: this.generateHealthLabels(ingredientStrings),
      cautions: [],
      totalNutrients: {
        ENERC_KCAL: {
          label: "Energy",
          quantity: Math.round(nutritionTotals.calories),
          unit: "kcal",
        },
        FAT: {
          label: "Fat",
          quantity: Math.round(nutritionTotals.fat * 10) / 10,
          unit: "g",
        },
        FASAT: {
          label: "Saturated Fat",
          quantity: Math.round(nutritionTotals.saturatedFat * 10) / 10,
          unit: "g",
        },
        CHOCDF: {
          label: "Carbohydrates",
          quantity: Math.round(nutritionTotals.carbs * 10) / 10,
          unit: "g",
        },
        FIBTG: {
          label: "Fiber",
          quantity: Math.round(nutritionTotals.fiber * 10) / 10,
          unit: "g",
        },
        SUGAR: {
          label: "Sugars",
          quantity: Math.round(nutritionTotals.sugar * 10) / 10,
          unit: "g",
        },
        PROCNT: {
          label: "Protein",
          quantity: Math.round(nutritionTotals.protein * 10) / 10,
          unit: "g",
        },
        CHOLE: {
          label: "Cholesterol",
          quantity: Math.round(nutritionTotals.cholesterol),
          unit: "mg",
        },
        NA: {
          label: "Sodium",
          quantity: Math.round(nutritionTotals.sodium),
          unit: "mg",
        },
        K: {
          label: "Potassium",
          quantity: Math.round(nutritionTotals.potassium),
          unit: "mg",
        },
        CA: {
          label: "Calcium",
          quantity: Math.round(nutritionTotals.calcium),
          unit: "mg",
        },
        FE: {
          label: "Iron",
          quantity: Math.round(nutritionTotals.iron * 10) / 10,
          unit: "mg",
        },
        VITA_RAE: {
          label: "Vitamin A",
          quantity: Math.round(nutritionTotals.vitaminA),
          unit: "µg",
        },
        VITC: {
          label: "Vitamin C",
          quantity: Math.round(nutritionTotals.vitaminC),
          unit: "mg",
        },
        VITD: {
          label: "Vitamin D",
          quantity: Math.round(nutritionTotals.vitaminD * 10) / 10,
          unit: "µg",
        },
      },
      totalDaily: {
        ENERC_KCAL: {
          label: "Energy",
          quantity: Math.round(
            (nutritionTotals.calories / dailyValues.calories) * 100,
          ),
          unit: "%",
        },
        FAT: {
          label: "Fat",
          quantity: Math.round((nutritionTotals.fat / dailyValues.fat) * 100),
          unit: "%",
        },
        FASAT: {
          label: "Saturated Fat",
          quantity: Math.round(
            (nutritionTotals.saturatedFat / dailyValues.saturatedFat) * 100,
          ),
          unit: "%",
        },
        CHOCDF: {
          label: "Carbohydrates",
          quantity: Math.round(
            (nutritionTotals.carbs / dailyValues.carbs) * 100,
          ),
          unit: "%",
        },
        FIBTG: {
          label: "Fiber",
          quantity: Math.round(
            (nutritionTotals.fiber / dailyValues.fiber) * 100,
          ),
          unit: "%",
        },
        PROCNT: {
          label: "Protein",
          quantity: Math.round(
            (nutritionTotals.protein / dailyValues.protein) * 100,
          ),
          unit: "%",
        },
        CHOLE: {
          label: "Cholesterol",
          quantity: Math.round(
            (nutritionTotals.cholesterol / dailyValues.cholesterol) * 100,
          ),
          unit: "%",
        },
        NA: {
          label: "Sodium",
          quantity: Math.round(
            (nutritionTotals.sodium / dailyValues.sodium) * 100,
          ),
          unit: "%",
        },
        CA: {
          label: "Calcium",
          quantity: Math.round(
            (nutritionTotals.calcium / dailyValues.calcium) * 100,
          ),
          unit: "%",
        },
        FE: {
          label: "Iron",
          quantity: Math.round((nutritionTotals.iron / dailyValues.iron) * 100),
          unit: "%",
        },
        VITA_RAE: {
          label: "Vitamin A",
          quantity: Math.round(
            (nutritionTotals.vitaminA / dailyValues.vitaminA) * 100,
          ),
          unit: "%",
        },
        VITC: {
          label: "Vitamin C",
          quantity: Math.round(
            (nutritionTotals.vitaminC / dailyValues.vitaminC) * 100,
          ),
          unit: "%",
        },
        VITD: {
          label: "Vitamin D",
          quantity: Math.round(
            (nutritionTotals.vitaminD / dailyValues.vitaminD) * 100,
          ),
          unit: "%",
        },
      },
      ingredients: ingredientAnalysis,
    };
  },

  async getNutritionForItem(itemString) {
    const parsedIngredient = this.parseIngredient(itemString);
    const grams = this.convertToGrams(
      parsedIngredient.quantity,
      parsedIngredient.unit,
      parsedIngredient.foodName,
    );

    try {
      const foodResults = await this.searchFoods(parsedIngredient.foodName, 1);

      if (foodResults.length > 0) {
        const foodData = foodResults[0];
        const multiplier = grams / 100;

        return {
          uri: `usda://nutrition-item/${foodData.fdcId}`,
          description: foodData.description,
          calories: Math.round(
            this.extractNutrientValue(foodData, NUTRIENT_IDS.CALORIES) *
              multiplier,
          ),
          totalWeight: grams,
          dietLabels: [],
          healthLabels: [],
          totalNutrients: {
            ENERC_KCAL: {
              label: "Energy",
              quantity: Math.round(
                this.extractNutrientValue(foodData, NUTRIENT_IDS.CALORIES) *
                  multiplier,
              ),
              unit: "kcal",
            },
            FAT: {
              label: "Fat",
              quantity:
                Math.round(
                  this.extractNutrientValue(foodData, NUTRIENT_IDS.FAT) *
                    multiplier *
                    10,
                ) / 10,
              unit: "g",
            },
            CHOCDF: {
              label: "Carbohydrates",
              quantity:
                Math.round(
                  this.extractNutrientValue(foodData, NUTRIENT_IDS.CARBS) *
                    multiplier *
                    10,
                ) / 10,
              unit: "g",
            },
            PROCNT: {
              label: "Protein",
              quantity:
                Math.round(
                  this.extractNutrientValue(foodData, NUTRIENT_IDS.PROTEIN) *
                    multiplier *
                    10,
                ) / 10,
              unit: "g",
            },
            FIBTG: {
              label: "Fiber",
              quantity:
                Math.round(
                  this.extractNutrientValue(foodData, NUTRIENT_IDS.FIBER) *
                    multiplier *
                    10,
                ) / 10,
              unit: "g",
            },
          },
          totalDaily: {
            ENERC_KCAL: {
              label: "Energy",
              quantity: Math.round(
                ((this.extractNutrientValue(foodData, NUTRIENT_IDS.CALORIES) *
                  multiplier) /
                  2000) *
                  100,
              ),
              unit: "%",
            },
          },
          ingredients: [
            {
              text: itemString,
              parsed: [
                {
                  quantity: parsedIngredient.quantity,
                  food: foodData.description,
                  weight: grams,
                },
              ],
            },
          ],
        };
      }
    } catch (error) {
      console.error("Error getting nutrition for item:", error);
    }

    return {
      uri: "usda://nutrition-item/unknown",
      description: parsedIngredient.foodName,
      calories: Math.round(grams * 1.5),
      totalWeight: grams,
      totalNutrients: {
        ENERC_KCAL: {
          label: "Energy",
          quantity: Math.round(grams * 1.5),
          unit: "kcal",
        },
      },
      totalDaily: {},
      ingredients: [
        {
          text: itemString,
        },
      ],
    };
  },

  generateDietLabels(ingredients) {
    const labels = [];
    const ingredientText = ingredients.join(" ").toLowerCase();

    if (
      ingredientText.includes("chicken") ||
      ingredientText.includes("beef") ||
      ingredientText.includes("fish") ||
      ingredientText.includes("salmon") ||
      ingredientText.includes("egg") ||
      ingredientText.includes("protein")
    ) {
      labels.push("High-Protein");
    }

    if (
      !ingredientText.includes("bread") &&
      !ingredientText.includes("pasta") &&
      !ingredientText.includes("rice") &&
      !ingredientText.includes("potato")
    ) {
      labels.push("Low-Carb");
    }

    if (labels.length === 0) {
      labels.push("Balanced");
    }

    return labels;
  },

  generateHealthLabels(ingredients) {
    const labels = [];
    const ingredientText = ingredients.join(" ").toLowerCase();

    if (
      !ingredientText.includes("chicken") &&
      !ingredientText.includes("beef") &&
      !ingredientText.includes("pork") &&
      !ingredientText.includes("fish") &&
      !ingredientText.includes("salmon") &&
      !ingredientText.includes("shrimp") &&
      !ingredientText.includes("meat")
    ) {
      labels.push("Vegetarian");

      if (
        !ingredientText.includes("egg") &&
        !ingredientText.includes("milk") &&
        !ingredientText.includes("cheese") &&
        !ingredientText.includes("cream") &&
        !ingredientText.includes("butter") &&
        !ingredientText.includes("yogurt")
      ) {
        labels.push("Vegan");
      }
    }

    if (
      !ingredientText.includes("flour") &&
      !ingredientText.includes("bread") &&
      !ingredientText.includes("pasta") &&
      !ingredientText.includes("wheat")
    ) {
      labels.push("Gluten-Free");
    }

    if (
      !ingredientText.includes("milk") &&
      !ingredientText.includes("cheese") &&
      !ingredientText.includes("cream") &&
      !ingredientText.includes("butter") &&
      !ingredientText.includes("yogurt")
    ) {
      labels.push("Dairy-Free");
    }

    return labels;
  },

  formatNutritionForDisplay(nutritionData) {
    const totalNutrients = nutritionData.totalNutrients || {};
    const totalDaily = nutritionData.totalDaily || {};
    const servings = nutritionData.yield || 1;

    return {
      servings: servings,
      caloriesPerServing: Math.round((nutritionData.calories || 0) / servings),
      totalCalories: Math.round(nutritionData.calories || 0),
      macros: {
        protein: {
          amount: Math.round((totalNutrients.PROCNT?.quantity || 0) / servings),
          unit: "g",
          dailyValue: Math.round((totalDaily.PROCNT?.quantity || 0) / servings),
        },
        carbs: {
          amount: Math.round((totalNutrients.CHOCDF?.quantity || 0) / servings),
          unit: "g",
          dailyValue: Math.round((totalDaily.CHOCDF?.quantity || 0) / servings),
        },
        fat: {
          amount: Math.round((totalNutrients.FAT?.quantity || 0) / servings),
          unit: "g",
          dailyValue: Math.round((totalDaily.FAT?.quantity || 0) / servings),
        },
        fiber: {
          amount: Math.round((totalNutrients.FIBTG?.quantity || 0) / servings),
          unit: "g",
          dailyValue: Math.round((totalDaily.FIBTG?.quantity || 0) / servings),
        },
        sugar: {
          amount: Math.round((totalNutrients.SUGAR?.quantity || 0) / servings),
          unit: "g",
          dailyValue: 0,
        },
        saturatedFat: {
          amount: Math.round((totalNutrients.FASAT?.quantity || 0) / servings),
          unit: "g",
          dailyValue: Math.round((totalDaily.FASAT?.quantity || 0) / servings),
        },
      },
      vitamins: {
        vitaminA: Math.round((totalDaily.VITA_RAE?.quantity || 0) / servings),
        vitaminC: Math.round((totalDaily.VITC?.quantity || 0) / servings),
        vitaminD: Math.round((totalDaily.VITD?.quantity || 0) / servings),
        calcium: Math.round((totalDaily.CA?.quantity || 0) / servings),
        iron: Math.round((totalDaily.FE?.quantity || 0) / servings),
        potassium: Math.round((totalNutrients.K?.quantity || 0) / servings),
      },
      other: {
        cholesterol: Math.round(
          (totalNutrients.CHOLE?.quantity || 0) / servings,
        ),
        sodium: Math.round((totalNutrients.NA?.quantity || 0) / servings),
      },
      dietLabels: nutritionData.dietLabels || [],
      healthLabels: nutritionData.healthLabels || [],
      ingredientBreakdown: nutritionData.ingredients || [],
    };
  },

  calculateDailyTotal(nutritionItems) {
    const dailyTotal = {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      fiber: 0,
      sugar: 0,
    };

    nutritionItems.forEach((item) => {
      dailyTotal.calories += item.caloriesPerServing || 0;
      dailyTotal.protein += item.macros?.protein?.amount || 0;
      dailyTotal.carbs += item.macros?.carbs?.amount || 0;
      dailyTotal.fat += item.macros?.fat?.amount || 0;
      dailyTotal.fiber += item.macros?.fiber?.amount || 0;
      dailyTotal.sugar += item.macros?.sugar?.amount || 0;
    });

    return dailyTotal;
  },
};

const ProductAPIService = {
  async searchProducts(filters = {}) {
    try {
      const queryParams = new URLSearchParams({
        page: filters.page || 1,
        page_size: filters.pageSize || 24,
        json: 1,
        ...(filters.searchTerms && {
          search_terms: filters.searchTerms,
        }),
        ...(filters.categories && {
          categories_tags_en: filters.categories,
        }),
        ...(filters.nutritionGrade && {
          nutrition_grades_tags: filters.nutritionGrade,
        }),
      });

      const response = await fetch(
        `${OPENFOODFACTS_API_BASE_URL}/cgi/search.pl?${queryParams}`,
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      return {
        count: data.count || 0,
        page: data.page || 1,
        pageSize: data.page_size || 24,
        products: (data.products || []).map((product) =>
          this.transformProductData(product),
        ),
      };
    } catch (error) {
      console.error("Error searching products:", error);
      return this.getFallbackProducts(filters);
    }
  },

  async getProductsByCategory(category, page = 1, pageSize = 24) {
    try {
      const response = await fetch(
        `${OPENFOODFACTS_API_BASE_URL}/category/${encodeURIComponent(
          category,
        )}.json?page=${page}&page_size=${pageSize}`,
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      return {
        count: data.count || 0,
        page: data.page || 1,
        products: (data.products || []).map((product) =>
          this.transformProductData(product),
        ),
      };
    } catch (error) {
      console.error("Error fetching products by category:", error);
      return {
        count: 0,
        page: 1,
        products: [],
      };
    }
  },

  async getPopularCategories() {
    return [
      {
        id: "breakfast_cereals",
        name: "Breakfast Cereals",
        icon: "fa-wheat-awn",
      },
      {
        id: "beverages",
        name: "Beverages",
        icon: "fa-bottle-water",
      },
      {
        id: "snacks",
        name: "Snacks",
        icon: "fa-cookie",
      },
      {
        id: "dairy",
        name: "Dairy Products",
        icon: "fa-cheese",
      },
      {
        id: "fruits",
        name: "Fruits",
        icon: "fa-apple-whole",
      },
      {
        id: "vegetables",
        name: "Vegetables",
        icon: "fa-carrot",
      },
      {
        id: "breads",
        name: "Breads",
        icon: "fa-bread-slice",
      },
      {
        id: "meats",
        name: "Meats",
        icon: "fa-drumstick-bite",
      },
      {
        id: "frozen_foods",
        name: "Frozen Foods",
        icon: "fa-snowflake",
      },
      {
        id: "sauces",
        name: "Sauces & Condiments",
        icon: "fa-jar",
      },
    ];
  },

  transformProductData(rawProduct) {
    return {
      barcode: rawProduct.code || rawProduct._id,
      name:
        rawProduct.product_name ||
        rawProduct.product_name_en ||
        "Unknown Product",
      brand: rawProduct.brands || "",
      categories: rawProduct.categories || "",
      image: rawProduct.image_front_url || rawProduct.image_url || null,
      thumbnailImage:
        rawProduct.image_front_small_url || rawProduct.image_small_url || null,
      nutritionGrade:
        rawProduct.nutrition_grades || rawProduct.nutrition_grade_fr || null,
      novaGroup: rawProduct.nova_group || null,
      ecoscore: rawProduct.ecoscore_grade || null,
      ingredients:
        rawProduct.ingredients_text || rawProduct.ingredients_text_en || "",
      allergens: rawProduct.allergens || "",
      quantity: rawProduct.quantity || "",
      servingSize: rawProduct.serving_size || "",
      nutrition: {
        calories:
          rawProduct.nutriments?.["energy-kcal_100g"] ||
          rawProduct.nutriments?.energy_100g ||
          0,
        fat: rawProduct.nutriments?.fat_100g || 0,
        saturatedFat: rawProduct.nutriments?.["saturated-fat_100g"] || 0,
        carbs: rawProduct.nutriments?.carbohydrates_100g || 0,
        sugar: rawProduct.nutriments?.sugars_100g || 0,
        fiber: rawProduct.nutriments?.fiber_100g || 0,
        protein: rawProduct.nutriments?.proteins_100g || 0,
        salt: rawProduct.nutriments?.salt_100g || 0,
        sodium: rawProduct.nutriments?.sodium_100g || 0,
      },
      labels: rawProduct.labels || "",
      origins: rawProduct.origins || "",
      stores: rawProduct.stores || "",
    };
  },

  getNutriScoreInfo(grade) {
    const nutriScoreData = {
      a: {
        label: "Excellent",
        color: "#038141",
        description: "Very good nutritional quality",
      },
      b: {
        label: "Good",
        color: "#85bb2f",
        description: "Good nutritional quality",
      },
      c: {
        label: "Average",
        color: "#fecb02",
        description: "Average nutritional quality",
      },
      d: {
        label: "Poor",
        color: "#ee8100",
        description: "Poor nutritional quality",
      },
      e: {
        label: "Bad",
        color: "#e63e11",
        description: "Bad nutritional quality",
      },
    };

    return (
      nutriScoreData[grade?.toLowerCase()] || {
        label: "Unknown",
        color: "#999",
        description: "No score available",
      }
    );
  },

  getNovaGroupInfo(novaGroup) {
    const novaGroupData = {
      1: {
        label: "Unprocessed",
        color: "#038141",
        description: "Unprocessed or minimally processed foods",
      },
      2: {
        label: "Processed Ingredients",
        color: "#85bb2f",
        description: "Processed culinary ingredients",
      },
      3: {
        label: "Processed",
        color: "#ee8100",
        description: "Processed foods",
      },
      4: {
        label: "Ultra-processed",
        color: "#e63e11",
        description: "Ultra-processed food and drink products",
      },
    };

    return (
      novaGroupData[novaGroup] || {
        label: "Unknown",
        color: "#999",
        description: "No classification available",
      }
    );
  },

  calculateNutritionPerServing(product, servingGrams = 100) {
    const multiplier = servingGrams / 100;
    const nutrition = product.nutrition;

    return {
      calories: Math.round(nutrition.calories * multiplier),
      fat: Math.round(nutrition.fat * multiplier * 10) / 10,
      saturatedFat: Math.round(nutrition.saturatedFat * multiplier * 10) / 10,
      carbs: Math.round(nutrition.carbs * multiplier * 10) / 10,
      sugar: Math.round(nutrition.sugar * multiplier * 10) / 10,
      fiber: Math.round(nutrition.fiber * multiplier * 10) / 10,
      protein: Math.round(nutrition.protein * multiplier * 10) / 10,
      salt: Math.round(nutrition.salt * multiplier * 100) / 100,
      sodium: Math.round(nutrition.sodium * multiplier),
    };
  },

  getFallbackProducts(filters = {}) {
    let fallbackProducts = [
      {
        code: "7613034626844",
        product_name: "Cheerios Original",
        brands: "Nestlé",
        categories: "Breakfast cereals",
        image_front_url:
          "https://images.openfoodfacts.org/images/products/761/303/462/6844/front_en.jpg",
        nutrition_grades: "a",
        nova_group: 4,
        nutriments: {
          "energy-kcal_100g": 372,
          fat_100g: 4.2,
          "saturated-fat_100g": 0.8,
          carbohydrates_100g: 74,
          sugars_100g: 4.8,
          fiber_100g: 8.6,
          proteins_100g: 8.4,
          salt_100g: 1.1,
        },
      },
      {
        code: "5000159484695",
        product_name: "Nutella",
        brands: "Ferrero",
        categories: "Spreads, Chocolate spreads",
        image_front_url:
          "https://images.openfoodfacts.org/images/products/500/015/948/4695/front_en.jpg",
        nutrition_grades: "e",
        nova_group: 4,
        nutriments: {
          "energy-kcal_100g": 539,
          fat_100g: 30.9,
          "saturated-fat_100g": 10.6,
          carbohydrates_100g: 57.5,
          sugars_100g: 56.3,
          fiber_100g: 0,
          proteins_100g: 6.3,
          salt_100g: 0.107,
        },
      },
    ];

    if (filters.searchTerms) {
      const searchTerm = filters.searchTerms.toLowerCase();
      fallbackProducts = fallbackProducts.filter(
        (product) =>
          product.product_name.toLowerCase().includes(searchTerm) ||
          product.brands.toLowerCase().includes(searchTerm),
      );
    }

    if (filters.nutritionGrade) {
      fallbackProducts = fallbackProducts.filter(
        (product) =>
          product.nutrition_grades === filters.nutritionGrade.toLowerCase(),
      );
    }

    return {
      count: fallbackProducts.length,
      page: filters.page || 1,
      pageSize: filters.pageSize || 24,
      products: fallbackProducts.map((product) =>
        this.transformProductData(product),
      ),
    };
  },
};

const AppState = {
  currentPage: "meals",
  searchQuery: "",
  selectedCategory: null,
  selectedArea: null,
  selectedMeal: null,
  categories: [],
  areas: [],
  meals: [],
  featuredMeals: [],
  isLoading: false,
  error: null,
  savedRecipes: [],
  dailyLog: {},
  mealNutritionCache: {},
};

const StateManagementService = {
  initializeState() {
    const dailyLog = localStorage.getItem(STORAGE_KEYS.DAILY_LOG);
    AppState.dailyLog = dailyLog ? JSON.parse(dailyLog) : {};

    AppState.streaks = this.calculateStreaks(AppState.dailyLog);

    return AppState;
  },

  calculateStreaks(dailyLog) {
    const today = new Date();
    let currentStreak = 0;
    let maxStreak = 0;

    for (let i = 0; i < 365; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateString = date.toISOString().split("T")[0];
      const dayLog = dailyLog[dateString];

      if (dayLog && dayLog.totalCalories > 0) {
        if (i === currentStreak) {
          currentStreak++;
        }
        maxStreak = Math.max(maxStreak, currentStreak);
      } else if (i > 0) {
        break;
      }
    }

    return {
      nutrition: currentStreak,
      maxNutrition: maxStreak,
    };
  },

  getState() {
    return AppState;
  },

  updateState(updates, persist = false) {
    Object.assign(AppState, updates);

    if (persist) {
      if (updates.dailyLog !== undefined) {
        localStorage.setItem(
          STORAGE_KEYS.DAILY_LOG,
          JSON.stringify(AppState.dailyLog),
        );
      }
    }

    window.dispatchEvent(new CustomEvent("stateChange", { detail: updates }));
  },

  saveRecipe(recipe) {
    const isAlreadySaved = AppState.savedRecipes.some(
      (savedRecipe) => savedRecipe.idMeal === recipe.idMeal,
    );

    if (!isAlreadySaved) {
      AppState.savedRecipes.push({
        ...recipe,
        savedAt: new Date().toISOString(),
      });

      this.updateState({ savedRecipes: AppState.savedRecipes }, true);
    }
  },

  isRecipeSaved(mealId) {
    return AppState.savedRecipes.some((recipe) => recipe.idMeal === mealId);
  },

  logDailyNutrition(date, mealData) {
    if (!AppState.dailyLog[date]) {
      AppState.dailyLog[date] = {
        meals: [],
        totalCalories: 0,
        totalProtein: 0,
        totalCarbs: 0,
        totalFat: 0,
        water: 0,
      };
    }

    AppState.dailyLog[date].meals.push(mealData);
    AppState.dailyLog[date].totalCalories += mealData.calories || 0;
    AppState.dailyLog[date].totalProtein += mealData.protein || 0;
    AppState.dailyLog[date].totalCarbs += mealData.carbs || 0;
    AppState.dailyLog[date].totalFat += mealData.fat || 0;

    this.updateState({ dailyLog: AppState.dailyLog }, true);
  },

  getTodayString() {
    return new Date().toISOString().split("T")[0];
  },

  getWeeklySummary() {
    const today = new Date();
    const weekDays = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      weekDays.push(date.toISOString().split("T")[0]);
    }

    return weekDays.map((date) => ({
      date: date,
      dayName: new Date(date).toLocaleDateString("en-US", { weekday: "short" }),
      nutrition: AppState.dailyLog[date] || { totalCalories: 0 },
    }));
  },
};

const UITemplateService = {
  createMealCard(meal) {
    return `
            <div class="recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group" data-meal-id="${
              meal.idMeal
            }">
                <div class="relative h-48 overflow-hidden">
                    <img 
                        class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                        src="${meal.strMealThumb}" 
                        alt="${meal.strMeal}"
                        loading="lazy"
                    />
                    <div class="absolute bottom-3 left-3 flex gap-2">
                        ${
                          meal.strCategory
                            ? `
                            <span class="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold rounded-lg">
                                <i class="fa-solid fa-tag text-emerald-600 mr-1"></i>${meal.strCategory}
                            </span>
                        `
                            : ""
                        }
                        ${
                          meal.strArea
                            ? `
                            <span class="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold rounded-lg">
                                <i class="fa-solid fa-globe text-blue-600 mr-1"></i>${meal.strArea}
                            </span>
                        `
                            : ""
                        }
                    </div>
                </div>
                <div class="p-4">
                    <h3 class="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1">
                        ${meal.strMeal}
                    </h3>
                    <p class="text-xs text-gray-600 mb-3 line-clamp-2">
                        ${
                          meal.strInstructions
                            ? meal.strInstructions.substring(0, 100) + "..."
                            : "Delicious recipe to try!"
                        }
                    </p>
                    <div class="flex items-center justify-between text-xs">
                        <span class="font-semibold text-gray-900">
                            <i class="fa-solid fa-utensils text-emerald-600 mr-1"></i>
                            ${meal.strCategory || "Various"}
                        </span>
                        <span class="font-semibold text-gray-500">
                            <i class="fa-solid fa-globe text-blue-500 mr-1"></i>
                            ${meal.strArea || "International"}
                        </span>
                    </div>
                </div>
            </div>
        `;
  },

  createCategoryCard(category) {
    const categoryStyles = {
      Beef: {
        bg: "from-red-50 to-rose-50",
        border: "border-red-200 hover:border-red-400",
        iconFrom: "from-red-400",
        iconTo: "to-rose-500",
        text: "text-red-600",
      },
      Chicken: {
        bg: "from-amber-50 to-orange-50",
        border: "border-amber-200 hover:border-amber-400",
        iconFrom: "from-amber-400",
        iconTo: "to-orange-500",
        text: "text-amber-600",
      },
      Dessert: {
        bg: "from-pink-50 to-rose-50",
        border: "border-pink-200 hover:border-pink-400",
        iconFrom: "from-pink-400",
        iconTo: "to-rose-500",
        text: "text-pink-600",
      },
      Lamb: {
        bg: "from-orange-50 to-amber-50",
        border: "border-orange-200 hover:border-orange-400",
        iconFrom: "from-orange-400",
        iconTo: "to-amber-500",
        text: "text-orange-600",
      },
      Miscellaneous: {
        bg: "from-slate-50 to-gray-50",
        border: "border-slate-200 hover:border-slate-400",
        iconFrom: "from-slate-400",
        iconTo: "to-gray-500",
        text: "text-slate-600",
      },
      Pasta: {
        bg: "from-yellow-50 to-amber-50",
        border: "border-yellow-200 hover:border-yellow-400",
        iconFrom: "from-yellow-400",
        iconTo: "to-amber-500",
        text: "text-yellow-600",
      },
      Pork: {
        bg: "from-rose-50 to-red-50",
        border: "border-rose-200 hover:border-rose-400",
        iconFrom: "from-rose-400",
        iconTo: "to-red-500",
        text: "text-rose-600",
      },
      Seafood: {
        bg: "from-cyan-50 to-blue-50",
        border: "border-cyan-200 hover:border-cyan-400",
        iconFrom: "from-cyan-400",
        iconTo: "to-blue-500",
        text: "text-cyan-600",
      },
      Side: {
        bg: "from-green-50 to-emerald-50",
        border: "border-green-200 hover:border-green-400",
        iconFrom: "from-green-400",
        iconTo: "to-emerald-500",
        text: "text-green-600",
      },
      Starter: {
        bg: "from-teal-50 to-cyan-50",
        border: "border-teal-200 hover:border-teal-400",
        iconFrom: "from-teal-400",
        iconTo: "to-cyan-500",
        text: "text-teal-600",
      },
      Vegan: {
        bg: "from-emerald-50 to-green-50",
        border: "border-emerald-200 hover:border-emerald-400",
        iconFrom: "from-emerald-400",
        iconTo: "to-green-500",
        text: "text-emerald-600",
      },
      Vegetarian: {
        bg: "from-lime-50 to-green-50",
        border: "border-lime-200 hover:border-lime-400",
        iconFrom: "from-lime-400",
        iconTo: "to-green-500",
        text: "text-lime-600",
      },
      Breakfast: {
        bg: "from-amber-50 to-orange-50",
        border: "border-amber-200 hover:border-amber-400",
        iconFrom: "from-amber-400",
        iconTo: "to-orange-500",
        text: "text-amber-600",
      },
    };

    const style =
      categoryStyles[category.strCategory] || categoryStyles.Miscellaneous;
    const icon = this.getCategoryIcon(category.strCategory);

    return `
            <div class="category-card bg-gradient-to-br ${style.bg} rounded-xl p-3 border ${style.border} hover:shadow-md cursor-pointer transition-all group" data-category="${category.strCategory}">
                <div class="flex items-center gap-2.5">
                    <div class="w-9 h-9 bg-gradient-to-br ${style.iconFrom} ${style.iconTo} rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm">
                        <i class="fa-solid ${icon} text-white text-sm"></i>
                    </div>
                    <div>
                        <h3 class="text-sm font-bold text-gray-900">${category.strCategory}</h3>
                    </div>
                </div>
            </div>
        `;
  },

  getCategoryIcon(categoryName) {
    const iconMap = {
      Beef: "fa-drumstick-bite",
      Chicken: "fa-drumstick-bite",
      Dessert: "fa-cake-candles",
      Lamb: "fa-drumstick-bite",
      Pasta: "fa-bowl-food",
      Pork: "fa-bacon",
      Seafood: "fa-fish",
      Side: "fa-plate-wheat",
      Starter: "fa-utensils",
      Vegan: "fa-leaf",
      Vegetarian: "fa-seedling",
      Breakfast: "fa-mug-hot",
      Miscellaneous: "fa-bowl-rice",
    };

    return iconMap[categoryName] || "fa-utensils";
  },

  createLoadingSpinner() {
    return `
            <div class="flex items-center justify-center py-12">
                <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
            </div>
        `;
  },

  createEmptyState(message, icon = "fa-search") {
    return `
            <div class="flex flex-col items-center justify-center py-12 text-center">
                <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <i class="fa-solid ${icon} text-gray-400 text-2xl"></i>
                </div>
                <p class="text-gray-500 text-lg">${message}</p>
            </div>
        `;
  },

  createAreaFilters(areas, selectedArea = null) {
    return `
            <button class="area-filter-btn px-4 py-2 ${
              selectedArea
                ? "bg-gray-100 text-gray-700"
                : "bg-emerald-600 text-white"
            } rounded-full font-medium text-sm whitespace-nowrap hover:bg-emerald-700 hover:text-white transition-all" data-area="">
                All Cuisines
            </button>
            ${areas
              .map(
                (area) => `
                <button class="area-filter-btn px-4 py-2 ${
                  selectedArea === area.strArea
                    ? "bg-emerald-600 text-white"
                    : "bg-gray-100 text-gray-700"
                } rounded-full font-medium text-sm whitespace-nowrap hover:bg-gray-200 transition-all" data-area="${
                  area.strArea
                }">
                    ${area.strArea}
                </button>
            `,
              )
              .join("")}
        `;
  },

  createProductCard(product) {
    const nutriScoreColors = {
      a: "bg-green-500",
      b: "bg-lime-500",
      c: "bg-yellow-500",
      d: "bg-orange-500",
      e: "bg-red-500",
    };

    const novaGroupColors = {
      1: "bg-green-500",
      2: "bg-lime-500",
      3: "bg-orange-500",
      4: "bg-red-500",
    };

    const nutriScoreColor =
      nutriScoreColors[product.nutritionGrade?.toLowerCase()] || "bg-gray-400";
    const novaGroupColor = novaGroupColors[product.novaGroup] || "bg-gray-400";

    return `
            <div class="product-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group" data-barcode="${
              product.barcode
            }">
                <div class="relative h-40 bg-gray-100 flex items-center justify-center overflow-hidden">
                    ${
                      product.image
                        ? `
                        <img 
                            class="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300" 
                            src="${product.image}" 
                            alt="${product.name}"
                            loading="lazy"
                            onerror="this.onerror=null; this.parentElement.innerHTML='<div class=\"w-16 h-16 bg-gray-200 rounded-xl flex items-center justify-center\"><i class=\"fa-solid fa-box text-gray-400 text-2xl\"></i></div>'"
                        />
                    `
                        : `
                        <div class="w-16 h-16 bg-gray-200 rounded-xl flex items-center justify-center">
                            <i class="fa-solid fa-box text-gray-400 text-2xl"></i>
                        </div>
                    `
                    }
                    
                    ${
                      product.nutritionGrade
                        ? `
                        <div class="absolute top-2 left-2 ${nutriScoreColor} text-white text-xs font-bold px-2 py-1 rounded uppercase">
                            Nutri-Score ${product.nutritionGrade.toUpperCase()}
                        </div>
                    `
                        : ""
                    }
                    
                    ${
                      product.novaGroup
                        ? `
                        <div class="absolute top-2 right-2 ${novaGroupColor} text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center" title="NOVA ${product.novaGroup}">
                            ${product.novaGroup}
                        </div>
                    `
                        : ""
                    }
                </div>
                
                <div class="p-4">
                    <p class="text-xs text-emerald-600 font-semibold mb-1 truncate">${
                      product.brand || "Unknown Brand"
                    }</p>
                    <h3 class="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-emerald-600 transition-colors">
                        ${product.name}
                    </h3>
                    
                    <div class="flex items-center gap-3 text-xs text-gray-500 mb-3">
                        ${
                          product.quantity
                            ? `<span><i class="fa-solid fa-weight-scale mr-1"></i>${product.quantity}</span>`
                            : ""
                        }
                        ${
                          product.nutrition?.calories
                            ? `<span><i class="fa-solid fa-fire mr-1"></i>${Math.round(
                                product.nutrition.calories,
                              )} kcal/100g</span>`
                            : ""
                        }
                    </div>
                    
                    <div class="grid grid-cols-4 gap-1 text-center">
                        <div class="bg-emerald-50 rounded p-1.5">
                            <p class="text-xs font-bold text-emerald-700">${
                              product.nutrition?.protein?.toFixed(1) || 0
                            }g</p>
                            <p class="text-[10px] text-gray-500">Protein</p>
                        </div>
                        <div class="bg-blue-50 rounded p-1.5">
                            <p class="text-xs font-bold text-blue-700">${
                              product.nutrition?.carbs?.toFixed(1) || 0
                            }g</p>
                            <p class="text-[10px] text-gray-500">Carbs</p>
                        </div>
                        <div class="bg-purple-50 rounded p-1.5">
                            <p class="text-xs font-bold text-purple-700">${
                              product.nutrition?.fat?.toFixed(1) || 0
                            }g</p>
                            <p class="text-[10px] text-gray-500">Fat</p>
                        </div>
                        <div class="bg-orange-50 rounded p-1.5">
                            <p class="text-xs font-bold text-orange-700">${
                              product.nutrition?.sugar?.toFixed(1) || 0
                            }g</p>
                            <p class="text-[10px] text-gray-500">Sugar</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
  },

  createProductDetailContent(product, nutriScoreInfo, novaGroupInfo) {
    return `
            <div class="p-6">
                <!-- Header -->
                <div class="flex items-start gap-6 mb-6">
                    <div class="w-32 h-32 bg-gray-100 rounded-xl flex items-center justify-center overflow-hidden flex-shrink-0">
                        ${
                          product.image
                            ? `
                            <img src="${product.image}" alt="${product.name}" class="w-full h-full object-contain"/>
                        `
                            : `
                            <i class="fa-solid fa-box text-gray-400 text-4xl"></i>
                        `
                        }
                    </div>
                    <div class="flex-1">
                        <p class="text-sm text-emerald-600 font-semibold mb-1">${
                          product.brand || "Unknown Brand"
                        }</p>
                        <h2 class="text-2xl font-bold text-gray-900 mb-2">${
                          product.name
                        }</h2>
                        <p class="text-sm text-gray-500 mb-3">${
                          product.quantity || ""
                        }</p>
                        
                        <div class="flex items-center gap-3">
                            ${
                              product.nutritionGrade
                                ? `
                                <div class="flex items-center gap-2 px-3 py-1.5 rounded-lg" style="background-color: ${
                                  nutriScoreInfo.color
                                }20">
                                    <span class="w-8 h-8 rounded flex items-center justify-center text-white font-bold" style="background-color: ${
                                      nutriScoreInfo.color
                                    }">
                                        ${product.nutritionGrade.toUpperCase()}
                                    </span>
                                    <div>
                                        <p class="text-xs font-bold" style="color: ${
                                          nutriScoreInfo.color
                                        }">Nutri-Score</p>
                                        <p class="text-[10px] text-gray-600">${
                                          nutriScoreInfo.label
                                        }</p>
                                    </div>
                                </div>
                            `
                                : ""
                            }
                            
                            ${
                              product.novaGroup
                                ? `
                                <div class="flex items-center gap-2 px-3 py-1.5 rounded-lg" style="background-color: ${novaGroupInfo.color}20">
                                    <span class="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold" style="background-color: ${novaGroupInfo.color}">
                                        ${product.novaGroup}
                                    </span>
                                    <div>
                                        <p class="text-xs font-bold" style="color: ${novaGroupInfo.color}">NOVA</p>
                                        <p class="text-[10px] text-gray-600">${novaGroupInfo.label}</p>
                                    </div>
                                </div>
                            `
                                : ""
                            }
                        </div>
                    </div>
                    <button class="close-product-modal text-gray-400 hover:text-gray-600">
                        <i class="fa-solid fa-times text-2xl"></i>
                    </button>
                </div>
                
                <!-- Nutrition Facts -->
                <div class="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-5 mb-6 border border-emerald-200">
                    <h3 class="font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <i class="fa-solid fa-chart-pie text-emerald-600"></i>
                        Nutrition Facts <span class="text-sm font-normal text-gray-500">(per 100g)</span>
                    </h3>
                    
                    <div class="text-center mb-4 pb-4 border-b border-emerald-200">
                        <p class="text-4xl font-bold text-gray-900">${Math.round(
                          product.nutrition?.calories || 0,
                        )}</p>
                        <p class="text-sm text-gray-500">Calories</p>
                    </div>
                    
                    <div class="grid grid-cols-4 gap-4">
                        <div class="text-center">
                            <div class="w-full bg-gray-200 rounded-full h-2 mb-2">
                                <div class="bg-emerald-500 h-2 rounded-full" style="width: ${Math.min(
                                  ((product.nutrition?.protein || 0) / 50) *
                                    100,
                                  100,
                                )}%"></div>
                            </div>
                            <p class="text-lg font-bold text-emerald-600">${
                              product.nutrition?.protein?.toFixed(1) || 0
                            }g</p>
                            <p class="text-xs text-gray-500">Protein</p>
                        </div>
                        <div class="text-center">
                            <div class="w-full bg-gray-200 rounded-full h-2 mb-2">
                                <div class="bg-blue-500 h-2 rounded-full" style="width: ${Math.min(
                                  ((product.nutrition?.carbs || 0) / 100) * 100,
                                  100,
                                )}%"></div>
                            </div>
                            <p class="text-lg font-bold text-blue-600">${
                              product.nutrition?.carbs?.toFixed(1) || 0
                            }g</p>
                            <p class="text-xs text-gray-500">Carbs</p>
                        </div>
                        <div class="text-center">
                            <div class="w-full bg-gray-200 rounded-full h-2 mb-2">
                                <div class="bg-purple-500 h-2 rounded-full" style="width: ${Math.min(
                                  ((product.nutrition?.fat || 0) / 65) * 100,
                                  100,
                                )}%"></div>
                            </div>
                            <p class="text-lg font-bold text-purple-600">${
                              product.nutrition?.fat?.toFixed(1) || 0
                            }g</p>
                            <p class="text-xs text-gray-500">Fat</p>
                        </div>
                        <div class="text-center">
                            <div class="w-full bg-gray-200 rounded-full h-2 mb-2">
                                <div class="bg-orange-500 h-2 rounded-full" style="width: ${Math.min(
                                  ((product.nutrition?.sugar || 0) / 50) * 100,
                                  100,
                                )}%"></div>
                            </div>
                            <p class="text-lg font-bold text-orange-600">${
                              product.nutrition?.sugar?.toFixed(1) || 0
                            }g</p>
                            <p class="text-xs text-gray-500">Sugar</p>
                        </div>
                    </div>
                    
                    <div class="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-emerald-200">
                        <div class="text-center">
                            <p class="text-sm font-semibold text-gray-900">${
                              product.nutrition?.saturatedFat?.toFixed(1) || 0
                            }g</p>
                            <p class="text-xs text-gray-500">Saturated Fat</p>
                        </div>
                        <div class="text-center">
                            <p class="text-sm font-semibold text-gray-900">${
                              product.nutrition?.fiber?.toFixed(1) || 0
                            }g</p>
                            <p class="text-xs text-gray-500">Fiber</p>
                        </div>
                        <div class="text-center">
                            <p class="text-sm font-semibold text-gray-900">${
                              product.nutrition?.salt?.toFixed(2) || 0
                            }g</p>
                            <p class="text-xs text-gray-500">Salt</p>
                        </div>
                    </div>
                </div>
                
                <!-- Additional Info -->
                ${
                  product.ingredients
                    ? `
                <div class="bg-gray-50 rounded-xl p-5 mb-6">
                    <h3 class="font-bold text-gray-900 mb-3 flex items-center gap-2">
                        <i class="fa-solid fa-list text-gray-600"></i>
                        Ingredients
                    </h3>
                    <p class="text-sm text-gray-600 leading-relaxed">${product.ingredients}</p>
                </div>
                `
                    : ""
                }
                
                ${
                  product.allergens
                    ? `
                <div class="bg-red-50 rounded-xl p-5 mb-6 border border-red-200">
                    <h3 class="font-bold text-red-700 mb-2 flex items-center gap-2">
                        <i class="fa-solid fa-triangle-exclamation"></i>
                        Allergens
                    </h3>
                    <p class="text-sm text-red-600">${product.allergens}</p>
                </div>
                `
                    : ""
                }
                
                <!-- Actions -->
                <div class="flex gap-3">
                    <button class="add-product-to-log flex-1 py-3 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 transition-all" data-barcode="${
                      product.barcode
                    }">
                        <i class="fa-solid fa-plus mr-2"></i>Log This Food
                    </button>
                    <button class="close-product-modal flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-all">
                        Close
                    </button>
                </div>
            </div>
        `;
  },

  createProductCategoryButton(category) {
    const gradientMap = {
      breakfast_cereals: "from-amber-500 to-orange-500",
      beverages: "from-blue-500 to-cyan-500",
      snacks: "from-purple-500 to-pink-500",
      dairy: "from-sky-400 to-blue-500",
      fruits: "from-red-500 to-rose-500",
      vegetables: "from-green-500 to-emerald-500",
      breads: "from-amber-600 to-yellow-500",
      meats: "from-red-600 to-rose-600",
      frozen_foods: "from-cyan-500 to-blue-600",
      sauces: "from-orange-500 to-red-500",
    };

    const gradient = gradientMap[category.id] || "from-gray-500 to-gray-600";

    return `
            <button class="product-category-btn flex-shrink-0 px-5 py-3 bg-gradient-to-r ${gradient} text-white rounded-xl font-semibold hover:shadow-lg transition-all" data-category="${category.id}">
                <i class="fa-solid ${category.icon} mr-2"></i>${category.name}
            </button>
        `;
  },
};

class NutritionRecipeApp {
  constructor() {
    this.state = StateManagementService.initializeState();
    this.currentPage = "meals";
    this.debounceTimer = null;

    this.routes = {
      "": "home",
      home: "meals",
      meals: "meals",
      products: "products",
    };

    this.init();
  }
  async init() {
    console.log("Initializing");

    this.setupEventListeners();
    this.setupRouting();

    if (window.location.pathname === "/" || window.location.pathname === "") {
      window.history.replaceState({ page: "meals" }, "", "/Meals&Recipes");
    }

    await this.loadInitialData();

    const currentPage = this.getPageFromURL();

    if (currentPage.type === "meal-detail" && currentPage.slug) {
      await this.loadMealFromSlug(currentPage.slug);
    } else {
      this.renderPage(currentPage.type);
      this.updateActiveNavLink(currentPage.type);
    }

    this.hideLoadingOverlay();
    console.log("Ready!");
  }

  setupRouting() {
    window.addEventListener("popstate", () => {
      const currentPage = this.getPageFromURL();

      if (currentPage.type === "meal-detail") {
        this.loadMealFromSlug(currentPage.slug);
      } else {
        this.renderPage(currentPage.type);
        this.updateActiveNavLink(currentPage.type);
      }
    });
  }

  getPageFromURL() {
    const path = window.location.pathname.replace(/^\//, "").replace(/\/$/, "");

    if (path.startsWith("meal/")) {
      return {
        type: "meal-detail",
        slug: path.replace("meal/", ""),
      };
    }

    return {
      type: this.routes[path] || "meals",
      slug: null,
    };
  }

  async loadMealFromSlug(slug) {
    try {
      const mealName = slug.replace(/-/g, " ");
      const meals = await MealAPIService.searchMealsByName(mealName);

      if (meals && meals.length > 0) {
        const meal =
          meals.find((m) => this.slugify(m.strMeal) === slug) || meals[0];

        StateManagementService.updateState({
          selectedMealId: meal.idMeal,
        });

        this.renderPage("meal-detail");
        this.updateActiveNavLink("meals");
      } else {
        this.navigateTo("meals");
      }
    } catch (error) {
      console.error("Error loading meal from URL:", error);
      this.navigateTo("meals");
    }
  }

  slugify(text) {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  navigateTo(page) {
    let path;

    if (page === "meals") {
      path = "/home";
    } else {
      path = `/${
        Object.keys(this.routes).find(
          (key) => this.routes[key] === page && key !== "" && key !== "home",
        ) || page
      }`;
    }

    if (window.location.pathname !== path) {
      window.history.pushState({ page: page }, "", path);
    }

    this.renderPage(page);
    this.updateActiveNavLink(page);
  }

  navigateToMeal(meal) {
    const path = `/meal/${this.slugify(meal.strMeal)}`;

    StateManagementService.updateState({
      selectedMealId: meal.idMeal,
    });

    window.history.pushState(
      { page: "meal-detail", mealId: meal.idMeal },
      "",
      path,
    );

    this.renderPage("meal-detail");
    this.updateActiveNavLink("meals");
  }

  hideLoadingOverlay() {
    const loadingOverlay = document.getElementById("app-loading-overlay");

    if (loadingOverlay) {
      loadingOverlay.style.opacity = "0";
      loadingOverlay.style.transition = "opacity 0.5s ease-out";

      setTimeout(() => {
        loadingOverlay.remove();
      }, 500);
    }
  }

  setupEventListeners() {
    document.querySelectorAll("#sidebar nav a").forEach((link) => {
      link.addEventListener("click", (event) => this.handleNavigation(event));
    });

    const searchInput = document.querySelector(
      '#search-filters-section input[type="text"]',
    );

    if (searchInput) {
      searchInput.addEventListener("input", (event) =>
        this.handleSearch(event),
      );
      searchInput.addEventListener("keypress", (event) => {
        if (event.key === "Enter") {
          this.performSearch(event.target.value);
        }
      });
    }

    this.setupViewToggle();

    document.addEventListener("click", (event) =>
      this.handleGlobalClick(event),
    );

    window.addEventListener("stateChange", (event) =>
      this.handleStateChange(event),
    );
  }

  setupViewToggle() {
    const gridViewButton = document.getElementById("grid-view-btn");
    const listViewButton = document.getElementById("list-view-btn");

    if (gridViewButton && listViewButton) {
      gridViewButton.addEventListener("click", () => this.setViewMode("grid"));
      listViewButton.addEventListener("click", () => this.setViewMode("list"));
    }
  }

  setViewMode(mode) {
    const gridViewButton = document.getElementById("grid-view-btn");
    const listViewButton = document.getElementById("list-view-btn");
    const recipesGrid = document.querySelector("#all-recipes-section .grid");

    if (!recipesGrid) return;

    if (mode === "grid") {
      // Grid view
      gridViewButton?.classList.add("bg-white", "shadow-sm");
      gridViewButton
        ?.querySelector("i")
        ?.classList.replace("text-gray-500", "text-gray-700");

      listViewButton?.classList.remove("bg-white", "shadow-sm");
      listViewButton
        ?.querySelector("i")
        ?.classList.replace("text-gray-700", "text-gray-500");

      recipesGrid.className = "grid grid-cols-4 gap-5";

      recipesGrid.querySelectorAll(".recipe-card").forEach((card) => {
        card.classList.remove("flex", "flex-row", "h-40");
        card.querySelector(".relative")?.classList.remove("w-48", "h-full");
        card.querySelector(".relative")?.classList.add("h-48");
        card.querySelector("img")?.classList.remove("h-full");
        card.querySelector("img")?.classList.add("h-full");

        const categoryBadge = card.querySelector(
          ".relative > .absolute.bottom-3",
        );
        if (categoryBadge) categoryBadge.classList.remove("hidden");
      });
    } else {
      // List view
      listViewButton?.classList.add("bg-white", "shadow-sm");
      listViewButton
        ?.querySelector("i")
        ?.classList.replace("text-gray-500", "text-gray-700");

      gridViewButton?.classList.remove("bg-white", "shadow-sm");
      gridViewButton
        ?.querySelector("i")
        ?.classList.replace("text-gray-700", "text-gray-500");

      recipesGrid.className = "grid grid-cols-2 gap-4";

      recipesGrid.querySelectorAll(".recipe-card").forEach((card) => {
        card.classList.add("flex", "flex-row", "h-40");
        card.querySelector(".relative")?.classList.add("w-48", "h-full");
        card.querySelector(".relative")?.classList.remove("h-48");

        const categoryBadge = card.querySelector(
          ".relative > .absolute.bottom-3",
        );
        if (categoryBadge) categoryBadge.classList.add("hidden");
      });
    }

    StateManagementService.updateState({
      viewMode: mode,
    });
  }

  handleNavigation(event) {
    event.preventDefault();

    const linkText =
      event.currentTarget.querySelector("span")?.textContent?.toLowerCase() ||
      "";
    let targetPage = "meals";

    if (linkText.includes("meals") || linkText.includes("recipes")) {
      targetPage = "meals";
    } else if (
      linkText.includes("products") ||
      linkText.includes("barcode") ||
      linkText.includes("scan")
    ) {
      targetPage = "products";
    } else if (linkText.includes("food log") || linkText.includes("log")) {
      targetPage = "foodlog";
    }

    this.navigateTo(targetPage);
  }

  handleGlobalClick(event) {
    if (event.target.closest(".recipe-card")) {
      const mealId = event.target.closest(".recipe-card").dataset.mealId;
      this.showMealDetail(mealId);
    }

    if (event.target.closest(".category-card")) {
      const category = event.target.closest(".category-card").dataset.category;
      this.filterByCategory(category);
    }

    if (event.target.closest(".area-filter-btn")) {
      const area = event.target.closest(".area-filter-btn").dataset.area;
      this.filterByArea(area);
    }

    if (event.target.closest(".close-detail-btn")) {
      this.closeMealDetail();
    }

    if (event.target.closest(".product-card")) {
      const barcode = event.target.closest(".product-card").dataset.barcode;
      this.showProductDetail(barcode);
    }
  }

  handleSearch(event) {
    const query = event.target.value.trim();

    clearTimeout(this.debounceTimer);

    this.debounceTimer = setTimeout(() => {
      if (query.length >= 2) {
        this.performSearch(query);
      } else if (query.length === 0) {
        this.loadAllRecipes();
      }
    }, 300);
  }

  async performSearch(query) {
    StateManagementService.updateState({
      isLoading: true,
      searchQuery: query,
    });

    const recipesGrid = document.querySelector("#all-recipes-section .grid");

    if (recipesGrid) {
      recipesGrid.innerHTML = UITemplateService.createLoadingSpinner();
    }

    try {
      const meals = await MealAPIService.searchMealsByName(query);

      StateManagementService.updateState({
        meals: meals,
        isLoading: false,
      });

      this.renderRecipeGrid(meals);

      const resultsText = document.querySelector(
        "#all-recipes-section p.text-gray-600",
      );
      if (resultsText) {
        resultsText.textContent = `Showing ${meals.length} recipes for "${query}"`;
      }
    } catch (error) {
      console.error("Search error:", error);

      StateManagementService.updateState({
        isLoading: false,
        error: error.message,
      });
    }
  }

  async loadInitialData() {
    try {
      const categories = await MealAPIService.getAllCategories();
      StateManagementService.updateState({ categories: categories });

      const areas = await MealAPIService.getAreaList();
      StateManagementService.updateState({ areas: areas });

      const meals = await MealAPIService.searchMealsByName("chicken");
      StateManagementService.updateState({ meals: meals });
    } catch (error) {
      console.error("Error loading initial data:", error);
    }
  }

  async loadAllRecipes() {
    const meals = await MealAPIService.searchMealsByName("");

    if (meals.length === 0) {
      const fallbackMeals = await MealAPIService.searchMealsByName("chicken");
      StateManagementService.updateState({ meals: fallbackMeals });
      this.renderRecipeGrid(fallbackMeals);
    } else {
      StateManagementService.updateState({ meals: meals });
      this.renderRecipeGrid(meals);
    }
  }

  renderPage(page) {
    this.currentPage = page;
    const mainContent = document.getElementById("main-content");

    this.updateHeader(page);

    ["products-section", "meal-detail-section", "foodlog-section"].forEach(
      (sectionId) => {
        const section = document.getElementById(sectionId);
        if (section) section.style.display = "none";
      },
    );

    switch (page) {
      case "meals":
        this.showMealsPage();
        break;
      case "products":
        this.showProductsPage();
        break;
      case "foodlog":
        this.showFoodLogPage();
        break;
      case "meal-detail":
        this.showMealDetailPage();
        break;
    }
  }

  updateHeader(page) {
    const headerTitle = document.querySelector("#header h1");
    const headerSubtitle = document.querySelector("#header p");

    const headerContent = {
      meals: {
        title: "Meals & Recipes",
        subtitle: "Discover delicious and nutritious recipes tailored for you",
      },
      products: {
        title: "Product Scanner",
        subtitle: "Search packaged foods by name or barcode",
      },
      foodlog: {
        title: "Food Log",
        subtitle: "Track your daily nutrition and food intake",
      },
      "meal-detail": {
        title: "Recipe Details",
        subtitle: "View full recipe information and nutrition facts",
      },
    };

    if (headerTitle && headerContent[page]) {
      headerTitle.textContent = headerContent[page].title;
    }

    if (headerSubtitle && headerContent[page]) {
      headerSubtitle.textContent = headerContent[page].subtitle;
    }
  }

  showMealsPage() {
    this.toggleSections(
      [
        "search-filters-section",
        "meal-categories-section",
        "all-recipes-section",
      ],
      true,
    );

    this.toggleSections(
      [
        "recipe-detail-modal",
        "nutritional-insights-section",
        "meal-planning-section",
        "community-section",
      ],
      false,
    );

    this.renderCategories();
    this.renderRecipeGrid(StateManagementService.getState().meals);
    this.renderAreaFilters();
  }

  toggleSections(sectionIds, show) {
    sectionIds.forEach((sectionId) => {
      const section = document.getElementById(sectionId);
      if (section) {
        section.style.display = show ? "" : "none";
      }
    });
  }

  renderCategories() {
    const categoriesSection = document.getElementById(
      "meal-categories-section",
    );
    if (!categoriesSection) return;

    const categoriesGrid = categoriesSection.querySelector(".grid");
    if (!categoriesGrid) return;

    categoriesGrid.className = "grid grid-cols-6 gap-3";

    const categories = StateManagementService.getState().categories || [];
    categoriesGrid.innerHTML = categories
      .slice(0, 12)
      .map((category) => UITemplateService.createCategoryCard(category))
      .join("");
  }

  renderRecipeGrid(meals) {
    const recipesGrid = document.querySelector("#all-recipes-section .grid");
    if (!recipesGrid) return;

    if (!meals || meals.length === 0) {
      recipesGrid.innerHTML = UITemplateService.createEmptyState(
        "No recipes found. Try a different search term.",
      );
      return;
    }

    recipesGrid.innerHTML = meals
      .map((meal) => UITemplateService.createMealCard(meal))
      .join("");

    const resultsText = document.querySelector(
      "#all-recipes-section p.text-gray-600",
    );
    if (resultsText) {
      resultsText.textContent = `Showing ${meals.length} recipes`;
    }
  }

  renderAreaFilters() {
    const filtersContainer = document.querySelector(
      "#search-filters-section .flex.items-center.gap-3",
    );
    if (!filtersContainer) return;

    const areas = StateManagementService.getState().areas || [];
    const selectedArea = StateManagementService.getState().selectedArea;

    filtersContainer.innerHTML = UITemplateService.createAreaFilters(
      areas.slice(0, 10),
      selectedArea,
    );
  }

  async filterByCategory(category) {
    StateManagementService.updateState({
      selectedCategory: category,
      isLoading: true,
    });

    const recipesGrid = document.querySelector("#all-recipes-section .grid");
    if (recipesGrid) {
      recipesGrid.innerHTML = UITemplateService.createLoadingSpinner();
    }

    try {
      const filteredMeals =
        await MealAPIService.filterMealsByCategory(category);

      const mealDetails = await Promise.all(
        filteredMeals
          .slice(0, 20)
          .map((meal) => MealAPIService.getMealById(meal.idMeal)),
      );

      const validMeals = mealDetails.filter((meal) => meal);

      StateManagementService.updateState({
        meals: validMeals,
        isLoading: false,
      });

      this.renderRecipeGrid(validMeals);

      const resultsText = document.querySelector(
        "#all-recipes-section p.text-gray-600",
      );
      if (resultsText) {
        resultsText.textContent = `Showing ${validMeals.length} ${category} recipes`;
      }
    } catch (error) {
      console.error("Filter error:", error);
      StateManagementService.updateState({
        isLoading: false,
      });
    }
  }

  async filterByArea(area) {
    StateManagementService.updateState({
      selectedArea: area,
      isLoading: true,
    });

    document.querySelectorAll(".area-filter-btn").forEach((button) => {
      if (button.dataset.area === area) {
        button.classList.add("bg-emerald-600", "text-white");
        button.classList.remove("bg-gray-100", "text-gray-700");
      } else {
        button.classList.remove("bg-emerald-600", "text-white");
        button.classList.add("bg-gray-100", "text-gray-700");
      }
    });

    const recipesGrid = document.querySelector("#all-recipes-section .grid");
    if (recipesGrid) {
      recipesGrid.innerHTML = UITemplateService.createLoadingSpinner();
    }

    try {
      let meals;

      if (area) {
        const filteredMeals = await MealAPIService.filterMealsByArea(area);
        const mealDetails = await Promise.all(
          filteredMeals
            .slice(0, 20)
            .map((meal) => MealAPIService.getMealById(meal.idMeal)),
        );
        meals = mealDetails.filter((meal) => meal);
      } else {
        meals = await MealAPIService.searchMealsByName("chicken");
      }

      StateManagementService.updateState({
        meals: meals,
        isLoading: false,
      });

      this.renderRecipeGrid(meals);

      const resultsText = document.querySelector(
        "#all-recipes-section p.text-gray-600",
      );
      if (resultsText) {
        resultsText.textContent = area
          ? `Showing ${meals.length} ${area} recipes`
          : `Showing ${meals.length} recipes`;
      }
    } catch (error) {
      console.error("Filter error:", error);
      StateManagementService.updateState({
        isLoading: false,
      });
    }
  }

  async showMealDetail(mealId) {
    StateManagementService.updateState({
      selectedMealId: mealId,
      isLoading: true,
    });

    try {
      const meal = await MealAPIService.getMealById(mealId);
      if (meal) {
        const path = `/meal/${this.slugify(meal.strMeal)}`;

        if (window.location.pathname !== path) {
          window.history.pushState(
            { page: "meal-detail", mealId: mealId },
            "",
            path,
          );
        }
      }
    } catch (error) {
      console.error("Error fetching meal for URL:", error);
    }

    this.renderPage("meal-detail");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  async showMealDetailPage() {
    this.hideRecipesSections();

    let detailSection = document.getElementById("meal-detail-section");

    if (!detailSection) {
      detailSection = document.createElement("section");
      detailSection.id = "meal-detail-section";
      detailSection.className = "px-8 py-6 bg-gray-50 min-h-screen";

      const mainContent = document.getElementById("main-content");
      const footer = document.getElementById("footer");
      mainContent.insertBefore(detailSection, footer);
    }

    detailSection.style.display = "";

    const mealId = StateManagementService.getState().selectedMealId;

    if (!mealId) {
      detailSection.innerHTML = `
      <div class="max-w-6xl mx-auto">
        <button id="back-to-meals-btn" class="flex items-center gap-2 text-gray-600 hover:text-emerald-600 font-medium mb-6 transition-colors">
          <i class="fa-solid fa-arrow-left"></i>
          <span>Back to Recipes</span>
        </button>
        ${UITemplateService.createEmptyState(
          "No recipe selected. Please select a recipe to view details.",
          "fa-utensils",
        )}
      </div>
    `;

      document
        .getElementById("back-to-meals-btn")
        ?.addEventListener("click", () => {
          detailSection.style.display = "none";
          this.showRecipesSections();
          this.navigateTo("meals");
        });

      return;
    }

    try {
      const meal = await MealAPIService.getMealById(mealId);

      if (!meal) throw new Error("Meal not found");

      const ingredients = MealAPIService.extractIngredients(meal);
      const instructions = MealAPIService.parseInstructions(
        meal.strInstructions,
      );

      StateManagementService.updateState({
        selectedMeal: meal,
        isLoading: false,
      });

      detailSection.innerHTML = this.createMealDetailPageContent(
        meal,
        ingredients,
        instructions,
      );

      this.setupMealDetailPageListeners(meal, ingredients);
      this.loadNutritionData(meal, ingredients);
    } catch (error) {
      console.error("Error loading meal detail:", error);

      StateManagementService.updateState({ isLoading: false });

      detailSection.innerHTML = `
      <div class="max-w-6xl mx-auto">
        <button id="back-to-meals-btn" class="flex items-center gap-2 text-gray-600 hover:text-emerald-600 font-medium mb-6 transition-colors">
          <i class="fa-solid fa-arrow-left"></i>
          <span>Back to Recipes</span>
        </button>
        ${UITemplateService.createEmptyState(
          "Failed to load recipe details. Please try again.",
          "fa-exclamation-circle",
        )}
      </div>
    `;

      document
        .getElementById("back-to-meals-btn")
        ?.addEventListener("click", () => {
          detailSection.style.display = "none";
          this.showRecipesSections();
          this.navigateTo("meals");
        });
    }
  }

  createMealDetailPageContent(meal, ingredients, instructions) {
    return `
            <div class="max-w-6xl mx-auto">
                <!-- Back Button -->
                <button id="back-to-meals-btn" class="flex items-center gap-2 text-gray-600 hover:text-emerald-600 font-medium mb-6 transition-colors">
                    <i class="fa-solid fa-arrow-left"></i>
                    <span>Back to Recipes</span>
                </button>
                
                <!-- Hero Section -->
                <div class="bg-white rounded-2xl shadow-lg overflow-hidden mb-8">
                    <div class="relative h-80 md:h-96">
                        <img src="${meal.strMealThumb}" alt="${
                          meal.strMeal
                        }" class="w-full h-full object-cover"/>
                        <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
                        <div class="absolute bottom-0 left-0 right-0 p-8">
                            <div class="flex items-center gap-3 mb-3">
                                ${
                                  meal.strCategory
                                    ? `
                                    <span class="px-3 py-1 bg-emerald-500 text-white text-sm font-semibold rounded-full">${meal.strCategory}</span>
                                `
                                    : ""
                                }
                                ${
                                  meal.strArea
                                    ? `
                                    <span class="px-3 py-1 bg-blue-500 text-white text-sm font-semibold rounded-full">${meal.strArea}</span>
                                `
                                    : ""
                                }
                                ${
                                  meal.strTags
                                    ? meal.strTags
                                        .split(",")
                                        .slice(0, 2)
                                        .map(
                                          (tag) => `
                                    <span class="px-3 py-1 bg-purple-500 text-white text-sm font-semibold rounded-full">${tag.trim()}</span>
                                `,
                                        )
                                        .join("")
                                    : ""
                                }
                            </div>
                            <h1 class="text-3xl md:text-4xl font-bold text-white mb-2">${
                              meal.strMeal
                            }</h1>
                            <div class="flex items-center gap-6 text-white/90">
                                <span class="flex items-center gap-2">
                                    <i class="fa-solid fa-clock"></i>
                                    <span>30 min</span>
                                </span>
                                <span class="flex items-center gap-2">
                                    <i class="fa-solid fa-utensils"></i>
                                    <span id="hero-servings">4 servings</span>
                                </span>
                                <span class="flex items-center gap-2">
                                    <i class="fa-solid fa-fire"></i>
                                    <span id="hero-calories">Calculating...</span>
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- Action Buttons -->
                <div class="flex flex-wrap gap-3 mb-8">
                    <button id="log-meal-btn" class="flex items-center gap-2 px-6 py-3 bg-gray-300 text-gray-500 rounded-xl font-semibold cursor-not-allowed transition-all" data-meal-id="${
                      meal.idMeal
                    }" disabled title="Waiting for nutrition data...">
                        <i class="fa-solid fa-spinner fa-spin"></i>
                        <span>Calculating...</span>
                    </button>
                    
                    
                </div>
                
                <!-- Main Content Grid -->
                <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <!-- Left Column - Ingredients & Instructions -->
                    <div class="lg:col-span-2 space-y-8">
                        <!-- Ingredients -->
                        <div class="bg-white rounded-2xl shadow-lg p-6">
                            <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <i class="fa-solid fa-list-check text-emerald-600"></i>
                                Ingredients
                                <span class="text-sm font-normal text-gray-500 ml-auto">${
                                  ingredients.length
                                } items</span>
                            </h2>
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                                ${ingredients
                                  .map(
                                    (ingredient) => `
                                    <div class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-emerald-50 transition-colors">
                                        <input type="checkbox" class="ingredient-checkbox w-5 h-5 text-emerald-600 rounded border-gray-300"/>
                                        <span class="text-gray-700">
                                            <span class="font-medium text-gray-900">${ingredient.measure}</span> ${ingredient.ingredient}
                                        </span>
                                    </div>
                                `,
                                  )
                                  .join("")}
                            </div>
                        </div>
                        
                        <!-- Instructions -->
                        <div class="bg-white rounded-2xl shadow-lg p-6">
                            <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <i class="fa-solid fa-shoe-prints text-emerald-600"></i>
                                Instructions
                            </h2>
                            <div class="space-y-4">
                                ${instructions
                                  .map(
                                    (step, index) => `
                                    <div class="flex gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors">
                                        <div class="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0">
                                            ${index + 1}
                                        </div>
                                        <p class="text-gray-700 leading-relaxed pt-2">${step}</p>
                                    </div>
                                `,
                                  )
                                  .join("")}
                            </div>
                        </div>
                        
                        ${
                          meal.strYoutube
                            ? `
                        <!-- Video Section -->
                        <div class="bg-white rounded-2xl shadow-lg p-6">
                            <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <i class="fa-solid fa-video text-red-500"></i>
                                Video Tutorial
                            </h2>
                            <div class="relative aspect-video rounded-xl overflow-hidden bg-gray-100">
                                <iframe 
                                    src="https://www.youtube.com/embed/${
                                      meal.strYoutube.split("v=")[1]
                                    }" 
                                    class="absolute inset-0 w-full h-full"
                                    frameborder="0" 
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                                    allowfullscreen>
                                </iframe>
                            </div>
                        </div>
                        `
                            : ""
                        }
                    </div>
                    
                    <!-- Right Column - Nutrition -->
                    <div class="space-y-6">
                        <!-- Nutrition Facts -->
                        <div class="bg-white rounded-2xl shadow-lg p-6 sticky top-24">
                            <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <i class="fa-solid fa-chart-pie text-emerald-600"></i>
                                Nutrition Facts
                            </h2>
                            <div id="nutrition-facts-container">
                                <div class="text-center py-8">
                                    <div class="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-100 mb-4">
                                        <i class="fa-solid fa-calculator text-emerald-600 text-xl animate-pulse"></i>
                                    </div>
                                    <p class="text-gray-700 font-medium mb-1">Calculating Nutrition</p>
                                    <p class="text-sm text-gray-500">Analyzing ingredients...</p>
                                    <div class="mt-4 flex justify-center">
                                        <div class="flex space-x-1">
                                            <div class="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style="animation-delay: 0ms"></div>
                                            <div class="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style="animation-delay: 150ms"></div>
                                            <div class="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style="animation-delay: 300ms"></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <!-- Source/Credit -->
                        ${
                          meal.strSource
                            ? `
                        <div class="bg-white rounded-2xl shadow-lg p-6">
                            <h3 class="text-sm font-semibold text-gray-900 mb-2">Recipe Source</h3>
                            <a href="${meal.strSource}" target="_blank" class="text-emerald-600 hover:text-emerald-700 text-sm flex items-center gap-2">
                                <i class="fa-solid fa-external-link"></i>
                                View Original Recipe
                            </a>
                        </div>
                        `
                            : ""
                        }
                    </div>
                </div>
            </div>
        `;
  }

  setupMealDetailPageListeners(meal) {
    document
      .getElementById("back-to-meals-btn")
      ?.addEventListener("click", () => {
        document.getElementById("meal-detail-section").style.display = "none";
        this.showRecipesSections();
        this.navigateTo("meals");
      });

    document.getElementById("log-meal-btn")?.addEventListener("click", () => {
      this.showLogMealModal(meal);
    });
  }

  hideRecipesSections() {
    document
      .getElementById("all-recipes-section")
      ?.style.setProperty("display", "none");
    document
      .getElementById("categories-grid")
      ?.style.setProperty("display", "none");
  }

  showRecipesSections() {
    document
      .getElementById("all-recipes-section")
      ?.style.setProperty("display", "");
    document
      .getElementById("categories-grid")
      ?.style.setProperty("display", "");
  }

  async loadNutritionData(meal, ingredients) {
    const nutritionContainer = document.getElementById(
      "nutrition-facts-container",
    );

    if (!nutritionContainer) return;

    try {
      const ingredientStrings = ingredients.map(
        (ing) => `${ing.measure} ${ing.ingredient}`,
      );
      const nutritionData = await NutritionAPIService.analyzeRecipe(
        meal.strMeal,
        ingredientStrings,
      );
      const formattedNutrition =
        NutritionAPIService.formatNutritionForDisplay(nutritionData);

      const nutritionCache =
        StateManagementService.getState().mealNutritionCache || {};
      nutritionCache[meal.idMeal] = formattedNutrition;
      StateManagementService.updateState({
        mealNutritionCache: nutritionCache,
      });

      nutritionContainer.innerHTML =
        this.createNutritionContent(formattedNutrition);

      const heroCalories = document.getElementById("hero-calories");
      const heroServings = document.getElementById("hero-servings");

      if (heroCalories)
        heroCalories.textContent = `${formattedNutrition.caloriesPerServing} cal/serving`;
      if (heroServings)
        heroServings.textContent = `${formattedNutrition.servings} servings`;

      const logButton = document.getElementById("log-meal-btn");
      if (logButton) {
        logButton.disabled = false;
        logButton.className =
          "flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all cursor-pointer";
        logButton.title = "";
        logButton.innerHTML = `
                    <i class="fa-solid fa-clipboard-list"></i>
                    <span>Log This Meal</span>
                `;
      }
    } catch (error) {
      console.error("Error loading nutrition data:", error);

      nutritionContainer.innerHTML = `
                <div class="text-center py-8">
                    <i class="fa-solid fa-exclamation-circle text-3xl text-red-400 mb-3"></i>
                    <p class="text-gray-600">Unable to load nutrition data</p>
                    <button id="retry-nutrition-btn" class="mt-3 text-emerald-600 hover:text-emerald-700 font-medium text-sm">
                        <i class="fa-solid fa-refresh mr-1"></i> Try Again
                    </button>
                </div>
            `;

      const heroCalories = document.getElementById("hero-calories");
      if (heroCalories) heroCalories.textContent = "N/A";

      const logButton = document.getElementById("log-meal-btn");
      if (logButton) {
        logButton.className =
          "flex items-center gap-2 px-6 py-3 bg-red-100 text-red-500 rounded-xl font-semibold cursor-not-allowed transition-all";
        logButton.title =
          'Nutrition data failed to load. Click "Try Again" in the nutrition section.';
        logButton.innerHTML = `
                    <i class="fa-solid fa-exclamation-triangle"></i>
                    <span>Unavailable</span>
                `;
      }

      document
        .getElementById("retry-nutrition-btn")
        ?.addEventListener("click", () => {
          nutritionContainer.innerHTML = `
                    <div class="text-center py-8">
                        <div class="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-100 mb-4">
                            <i class="fa-solid fa-calculator text-emerald-600 text-xl animate-pulse"></i>
                        </div>
                        <p class="text-gray-700 font-medium mb-1">Calculating Nutrition</p>
                        <p class="text-sm text-gray-500">Analyzing ingredients...</p>
                        <div class="mt-4 flex justify-center">
                            <div class="flex space-x-1">
                                <div class="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style="animation-delay: 0ms"></div>
                                <div class="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style="animation-delay: 150ms"></div>
                                <div class="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style="animation-delay: 300ms"></div>
                            </div>
                        </div>
                    </div>
                `;

          if (heroCalories) heroCalories.textContent = "Calculating...";

          if (logButton) {
            logButton.disabled = true;
            logButton.className =
              "flex items-center gap-2 px-6 py-3 bg-gray-300 text-gray-500 rounded-xl font-semibold cursor-not-allowed transition-all";
            logButton.title = "Waiting for nutrition data...";
            logButton.innerHTML = `
                        <i class="fa-solid fa-spinner fa-spin"></i>
                        <span>Calculating...</span>
                    `;
          }

          this.loadNutritionData(meal, ingredients);
        });
    }
  }

  createNutritionContent(nutritionData) {
    return `
            <p class="text-sm text-gray-500 mb-4">Per serving</p>
            
            <div class="text-center py-4 mb-4 bg-linear-to-br from-emerald-50 to-teal-50 rounded-xl">
                <p class="text-sm text-gray-600">Calories per serving</p>
                <p class="text-4xl font-bold text-emerald-600">${
                  nutritionData.caloriesPerServing
                }</p>
                <p class="text-xs text-gray-500 mt-1">Total: ${
                  nutritionData.totalCalories
                } cal</p>
            </div>
            
            <div class="space-y-4">
                <div class="flex items-center justify-between">
                    <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-emerald-500"></div>
                        <span class="text-gray-700">Protein</span>
                    </div>
                    <span class="font-bold text-gray-900">${
                      nutritionData.macros.protein.amount
                    }g</span>
                </div>
                <div class="w-full bg-gray-100 rounded-full h-2">
                    <div class="bg-emerald-500 h-2 rounded-full" style="width: ${Math.min(
                      nutritionData.macros.protein.dailyValue,
                      100,
                    )}%"></div>
                </div>
                
                <div class="flex items-center justify-between">
                    <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-blue-500"></div>
                        <span class="text-gray-700">Carbs</span>
                    </div>
                    <span class="font-bold text-gray-900">${
                      nutritionData.macros.carbs.amount
                    }g</span>
                </div>
                <div class="w-full bg-gray-100 rounded-full h-2">
                    <div class="bg-blue-500 h-2 rounded-full" style="width: ${Math.min(
                      nutritionData.macros.carbs.dailyValue,
                      100,
                    )}%"></div>
                </div>
                
                <div class="flex items-center justify-between">
                    <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-purple-500"></div>
                        <span class="text-gray-700">Fat</span>
                    </div>
                    <span class="font-bold text-gray-900">${
                      nutritionData.macros.fat.amount
                    }g</span>
                </div>
                <div class="w-full bg-gray-100 rounded-full h-2">
                    <div class="bg-purple-500 h-2 rounded-full" style="width: ${Math.min(
                      nutritionData.macros.fat.dailyValue,
                      100,
                    )}%"></div>
                </div>
                
                <div class="flex items-center justify-between">
                    <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-orange-500"></div>
                        <span class="text-gray-700">Fiber</span>
                    </div>
                    <span class="font-bold text-gray-900">${
                      nutritionData.macros.fiber.amount
                    }g</span>
                </div>
                <div class="w-full bg-gray-100 rounded-full h-2">
                    <div class="bg-orange-500 h-2 rounded-full" style="width: ${Math.min(
                      nutritionData.macros.fiber.dailyValue,
                      100,
                    )}%"></div>
                </div>
                
                <div class="flex items-center justify-between">
                    <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-pink-500"></div>
                        <span class="text-gray-700">Sugar</span>
                    </div>
                    <span class="font-bold text-gray-900">${
                      nutritionData.macros.sugar.amount
                    }g</span>
                </div>
                <div class="w-full bg-gray-100 rounded-full h-2">
                    <div class="bg-pink-500 h-2 rounded-full" style="width: ${Math.min(
                      Math.round(
                        (nutritionData.macros.sugar.amount / 50) * 100,
                      ),
                      100,
                    )}%"></div>
                </div>
                
                <div class="flex items-center justify-between">
                    <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-red-500"></div>
                        <span class="text-gray-700">Saturated Fat</span>
                    </div>
                    <span class="font-bold text-gray-900">${
                      nutritionData.macros.saturatedFat.amount
                    }g</span>
                </div>
                <div class="w-full bg-gray-100 rounded-full h-2">
                    <div class="bg-red-500 h-2 rounded-full" style="width: ${Math.min(
                      nutritionData.macros.saturatedFat.dailyValue,
                      100,
                    )}%"></div>
                </div>
            </div>
            
            <div class="mt-6 pt-6 border-t border-gray-100">
                <h3 class="text-sm font-semibold text-gray-900 mb-3">Vitamins & Minerals (% Daily Value)</h3>
                <div class="grid grid-cols-2 gap-3 text-sm">
                    <div class="flex justify-between">
                        <span class="text-gray-600">Vitamin A</span>
                        <span class="font-medium">${
                          nutritionData.vitamins.vitaminA
                        }%</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-600">Vitamin C</span>
                        <span class="font-medium">${
                          nutritionData.vitamins.vitaminC
                        }%</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-600">Calcium</span>
                        <span class="font-medium">${
                          nutritionData.vitamins.calcium
                        }%</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-600">Iron</span>
                        <span class="font-medium">${
                          nutritionData.vitamins.iron
                        }%</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-600">Vitamin D</span>
                        <span class="font-medium">${
                          nutritionData.vitamins.vitaminD
                        }%</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-600">Potassium</span>
                        <span class="font-medium">${
                          nutritionData.vitamins.potassium
                        }mg</span>
                    </div>
                </div>
            </div>
            
            <div class="mt-6 pt-6 border-t border-gray-100">
                <h3 class="text-sm font-semibold text-gray-900 mb-3">Other</h3>
                <div class="grid grid-cols-2 gap-3 text-sm">
                    <div class="flex justify-between">
                        <span class="text-gray-600">Cholesterol</span>
                        <span class="font-medium">${
                          nutritionData.other.cholesterol
                        }mg</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-600">Sodium</span>
                        <span class="font-medium">${
                          nutritionData.other.sodium
                        }mg</span>
                    </div>
                </div>
            </div>
            
            ${
              nutritionData.dietLabels.length > 0 ||
              nutritionData.healthLabels.length > 0
                ? `
            <div class="mt-6 pt-6 border-t border-gray-100">
                <h3 class="text-sm font-semibold text-gray-900 mb-3">Diet Labels</h3>
                <div class="flex flex-wrap gap-2">
                    ${nutritionData.dietLabels
                      .map(
                        (label) =>
                          `<span class="px-2 py-1 bg-emerald-100 text-emerald-700 text-xs font-medium rounded-full">${label}</span>`,
                      )
                      .join("")}
                    ${nutritionData.healthLabels
                      .map(
                        (label) =>
                          `<span class="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">${label}</span>`,
                      )
                      .join("")}
                </div>
            </div>
            `
                : ""
            }
        `;
  }

  showLogMealModal(meal) {
    const nutritionCache =
      StateManagementService.getState().mealNutritionCache || {};
    const nutritionData = nutritionCache[meal.idMeal];

    const modal = document.createElement("div");
    modal.className =
      "fixed inset-0 bg-black/50 flex items-center justify-center z-50";
    modal.id = "log-meal-modal";

    modal.innerHTML = `
            <div class="bg-white rounded-2xl p-6 max-w-md w-full mx-4">
                <div class="flex items-center gap-4 mb-6">
                    <img src="${meal.strMealThumb}" alt="${
                      meal.strMeal
                    }" class="w-16 h-16 rounded-xl object-cover"/>
                    <div>
                        <h3 class="text-xl font-bold text-gray-900">Log This Meal</h3>
                        <p class="text-gray-500 text-sm">${meal.strMeal}</p>
                    </div>
                </div>
                
                <div class="mb-6">
                    <label class="block text-sm font-semibold text-gray-700 mb-2">Number of Servings</label>
                    <div class="flex items-center gap-3">
                        <button id="decrease-servings" class="w-10 h-10 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center">
                            <i class="fa-solid fa-minus text-gray-600"></i>
                        </button>
                        <input type="number" id="meal-servings" value="1" min="0.5" max="10" step="0.5" 
                            class="w-20 text-center text-xl font-bold border-2 border-gray-200 rounded-lg py-2"/>
                        <button id="increase-servings" class="w-10 h-10 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center">
                            <i class="fa-solid fa-plus text-gray-600"></i>
                        </button>
                    </div>
                </div>
                
                ${
                  nutritionData
                    ? `
                <div class="bg-emerald-50 rounded-xl p-4 mb-6">
                    <p class="text-sm text-gray-600 mb-2">Estimated nutrition per serving:</p>
                    <div class="grid grid-cols-4 gap-2 text-center">
                        <div>
                            <p class="text-lg font-bold text-emerald-600" id="modal-calories">${
                              nutritionData.caloriesPerServing
                            }</p>
                            <p class="text-xs text-gray-500">Calories</p>
                        </div>
                        <div>
                            <p class="text-lg font-bold text-blue-600" id="modal-protein">${
                              nutritionData.macros?.protein?.amount || 0
                            }g</p>
                            <p class="text-xs text-gray-500">Protein</p>
                        </div>
                        <div>
                            <p class="text-lg font-bold text-amber-600" id="modal-carbs">${
                              nutritionData.macros?.carbs?.amount || 0
                            }g</p>
                            <p class="text-xs text-gray-500">Carbs</p>
                        </div>
                        <div>
                            <p class="text-lg font-bold text-purple-600" id="modal-fat">${
                              nutritionData.macros?.fat?.amount || 0
                            }g</p>
                            <p class="text-xs text-gray-500">Fat</p>
                        </div>
                    </div>
                </div>
                `
                    : `
                <div class="bg-gray-50 rounded-xl p-4 mb-6">
                    <p class="text-sm text-gray-500 text-center">Nutrition information not available for this meal</p>
                </div>
                `
                }
                
                <div class="flex gap-3">
                    <button id="cancel-log-meal" class="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-all">
                        Cancel
                    </button>
                    <button id="confirm-log-meal" class="flex-1 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all">
                        <i class="fa-solid fa-clipboard-list mr-2"></i>
                        Log Meal
                    </button>
                </div>
            </div>
        `;

    document.body.appendChild(modal);

    const servingsInput = modal.querySelector("#meal-servings");

    modal.querySelector("#decrease-servings")?.addEventListener("click", () => {
      const currentValue = parseFloat(servingsInput.value);
      if (currentValue > 0.5) {
        servingsInput.value = (currentValue - 0.5).toFixed(1);
      }
    });

    modal.querySelector("#increase-servings")?.addEventListener("click", () => {
      const currentValue = parseFloat(servingsInput.value);
      if (currentValue < 10) {
        servingsInput.value = (currentValue + 0.5).toFixed(1);
      }
    });

    modal.querySelector("#cancel-log-meal")?.addEventListener("click", () => {
      modal.remove();
    });

    modal.querySelector("#confirm-log-meal")?.addEventListener("click", () => {
      const servings = parseFloat(servingsInput.value) || 1;
      this.logMealToDaily(meal, servings, nutritionData);
      modal.remove();
    });

    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        modal.remove();
      }
    });
  }

  logMealToDaily(meal, servings, nutritionData) {
    const today = StateManagementService.getTodayString();

    const mealLog = {
      type: "meal",
      name: meal.strMeal,
      mealId: meal.idMeal,
      category: meal.strCategory,
      thumbnail: meal.strMealThumb,
      servings: servings,
      nutrition: {
        calories: nutritionData
          ? Math.round(nutritionData.caloriesPerServing * servings)
          : 0,
        protein: nutritionData
          ? Math.round((nutritionData.macros?.protein?.amount || 0) * servings)
          : 0,
        carbs: nutritionData
          ? Math.round((nutritionData.macros?.carbs?.amount || 0) * servings)
          : 0,
        fat: nutritionData
          ? Math.round((nutritionData.macros?.fat?.amount || 0) * servings)
          : 0,
      },
      loggedAt: new Date().toISOString(),
    };

    StateManagementService.logDailyNutrition(today, mealLog);

    Swal.fire({
      title: "Meal logged",
      html: `
    <div>
      <p style="margin-bottom: 15px;">
        ${meal.strMeal} (${servings} serving${
          servings !== 1 ? "s" : ""
        }) logged successfully!
      </p>
      <p style="font-weight: bold; color: #00BC7D; font-size: 18px; margin: 0;">
        +${
          nutritionData
            ? Math.round(nutritionData.caloriesPerServing * servings)
            : 0
        } Calories
      </p>
    </div>
  `,
      icon: "success",
      timer: 3000,
      showConfirmButton: false,
    });

    if (this.currentPage === "foodlog") {
      this.showFoodLogPage();
    }
  }

  closeMealDetail() {
    this.navigateTo("meals");
    StateManagementService.updateState({
      selectedMeal: null,
      selectedMealId: null,
    });
  }

  showNotification(message, type = "info") {
    const typeColors = {
      success: "bg-emerald-500",
      error: "bg-red-500",
      info: "bg-blue-500",
      warning: "bg-amber-500",
    };

    const toast = document.createElement("div");
    toast.className = `fixed bottom-4 right-4 ${typeColors[type]} text-white px-6 py-3 rounded-lg shadow-lg z-50 toast-notification`;
    toast.textContent = message;

    document.body.appendChild(toast);

    setTimeout(() => toast.remove(), 3000);
  }

  handleStateChange(event) {
    console.log("State changed:", event.detail);
  }

  showProductsPage() {
    this.toggleSections(
      [
        "search-filters-section",
        "featured-recipes-section",
        "meal-categories-section",
        "all-recipes-section",
        "meal-planning-section",
        "nutritional-insights-section",
      ],
      false,
    );

    this.renderProductsSection();
  }

  async renderProductsSection() {
    let productsSection = document.getElementById("products-section");

    if (!productsSection) {
      productsSection = document.createElement("section");
      productsSection.id = "products-section";
      productsSection.className = "px-8 py-8 bg-gray-50 min-h-screen";

      const mainContent = document.getElementById("main-content");
      const footer = document.getElementById("footer");
      mainContent.insertBefore(productsSection, footer);
    }

    productsSection.style.display = "";

    const categories = await ProductAPIService.getPopularCategories();

    productsSection.innerHTML = `
            <div class="max-w-7xl mx-auto">
                <!-- Search Header -->
                <div class="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl p-6 mb-6 text-white">
                    <h2 class="text-2xl font-bold mb-2">
                        <i class="fa-solid fa-barcode mr-2"></i>
                        Product Search & Barcode Scanner
                    </h2>
                    <p class="opacity-90 mb-4">Search for packaged food products to view nutrition information</p>
                    
                    <div class="flex gap-3">
                        <div class="flex-1 relative">
                            <input type="text" id="product-search-input" 
                                placeholder="Search by product name (e.g., Cheerios, Nutella, Coca-Cola...)" 
                                class="w-full px-5 py-3.5 pr-12 bg-white/90 backdrop-blur-sm text-gray-900 rounded-xl placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white/50"/>
                            <i class="fa-solid fa-search absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                        </div>
                        <button id="search-product-btn" class="px-6 py-3.5 bg-white text-emerald-700 rounded-xl font-semibold hover:bg-gray-100 transition-all">
                            Search
                        </button>
                    </div>
                    
                    <div class="flex items-center gap-4 mt-4">
                        <div class="flex-1 h-px bg-white/30"></div>
                        <span class="text-sm opacity-80">or</span>
                        <div class="flex-1 h-px bg-white/30"></div>
                    </div>
                    
                    <div class="mt-4 flex gap-3">
                        <div class="flex-1 relative">
                            <input type="text" id="barcode-input" 
                                placeholder="Enter barcode number (e.g., 7613034626844)" 
                                class="w-full px-5 py-3.5 pr-12 bg-white/90 backdrop-blur-sm text-gray-900 rounded-xl placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white/50"/>
                            <i class="fa-solid fa-barcode absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                        </div>
                        <button id="lookup-barcode-btn" class="px-6 py-3.5 bg-amber-500 text-white rounded-xl font-semibold hover:bg-amber-600 transition-all">
                            <i class="fa-solid fa-search mr-2"></i>Lookup
                        </button>
                    </div>
                </div>
                
                <!-- Nutrition Grade Filter -->
                <div class="flex items-center gap-4 mb-6">
                    <span class="text-sm font-medium text-gray-700">Filter by Nutri-Score:</span>
                    <div class="flex gap-2">
                        <button class="nutri-score-filter px-4 py-2 rounded-lg text-sm font-bold transition-all bg-gray-100 text-gray-700 hover:bg-gray-200" data-grade="">All</button>
                        <button class="nutri-score-filter px-4 py-2 rounded-lg text-sm font-bold transition-all bg-green-100 text-green-700 hover:bg-green-200" data-grade="a">A</button>
                        <button class="nutri-score-filter px-4 py-2 rounded-lg text-sm font-bold transition-all bg-lime-100 text-lime-700 hover:bg-lime-200" data-grade="b">B</button>
                        <button class="nutri-score-filter px-4 py-2 rounded-lg text-sm font-bold transition-all bg-yellow-100 text-yellow-700 hover:bg-yellow-200" data-grade="c">C</button>
                        <button class="nutri-score-filter px-4 py-2 rounded-lg text-sm font-bold transition-all bg-orange-100 text-orange-700 hover:bg-orange-200" data-grade="d">D</button>
                        <button class="nutri-score-filter px-4 py-2 rounded-lg text-sm font-bold transition-all bg-red-100 text-red-700 hover:bg-red-200" data-grade="e">E</button>
                    </div>
                </div>
                
                <!-- Category Buttons -->
                <div class="mb-6">
                    <h3 class="text-lg font-semibold text-gray-900 mb-3">Browse by Category</h3>
                    <div class="flex gap-3 overflow-x-auto pb-2">
                        ${categories
                          .map((category) =>
                            UITemplateService.createProductCategoryButton(
                              category,
                            ),
                          )
                          .join("")}
                    </div>
                </div>

                <!-- Results Info -->
                <div class="flex items-center justify-between mb-4">
                    <p id="products-count" class="text-sm text-gray-600">Search for products to see results</p>
                </div>

                <!-- Products Grid -->
                <div class="grid grid-cols-4 gap-5" id="products-grid">
                    <!-- Products will be loaded here -->
                </div>
                
                <!-- Loading State -->
                <div id="products-loading" class="hidden py-12">
                    ${UITemplateService.createLoadingSpinner()}
                </div>
                
                <!-- Empty State -->
                <div id="products-empty" class="py-12">
                    <div class="text-center">
                        <div class="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <i class="fa-solid fa-box-open text-gray-400 text-3xl"></i>
                        </div>
                        <p class="text-gray-500 text-lg mb-2">No products to display</p>
                        <p class="text-gray-400 text-sm">Search for a product or browse by category</p>
                    </div>
                </div>
            </div>
        `;

    this.setupProductsListeners();
  }

  setupProductsListeners() {
    document
      .getElementById("search-product-btn")
      ?.addEventListener("click", () => {
        const query = document
          .getElementById("product-search-input")
          ?.value.trim();
        if (query) {
          this.searchProducts(query);
        }
      });

    document
      .getElementById("product-search-input")
      ?.addEventListener("keypress", (event) => {
        if (event.key === "Enter") {
          const query = event.target.value.trim();
          if (query) {
            this.searchProducts(query);
          }
        }
      });

    document
      .getElementById("lookup-barcode-btn")
      ?.addEventListener("click", () => {
        const barcode = document.getElementById("barcode-input")?.value.trim();
        if (barcode) {
          this.lookupBarcode(barcode);
        }
      });

    document
      .getElementById("barcode-input")
      ?.addEventListener("keypress", (event) => {
        if (event.key === "Enter") {
          const barcode = event.target.value.trim();
          if (barcode) {
            this.lookupBarcode(barcode);
          }
        }
      });

    document.querySelectorAll(".nutri-score-filter").forEach((button) => {
      button.addEventListener("click", () => {
        document.querySelectorAll(".nutri-score-filter").forEach((btn) => {
          btn.classList.remove("ring-2", "ring-gray-900");
        });

        button.classList.add("ring-2", "ring-gray-900");

        const grade = button.dataset.grade;
        const query =
          document.getElementById("product-search-input")?.value.trim() || "";

        if (query) {
          this.searchProducts(query, grade);
        }
      });
    });

    document.querySelectorAll(".product-category-btn").forEach((button) => {
      button.addEventListener("click", () => {
        const category = button.dataset.category;
        this.searchProductsByCategory(category);
      });
    });

    document
      .getElementById("products-grid")
      ?.addEventListener("click", (event) => {
        const productCard = event.target.closest(".product-card");
        if (productCard) {
          const barcode = productCard.dataset.barcode;
          this.showProductDetail(barcode);
        }
      });
  }

  async searchProducts(query, nutriScoreGrade = "") {
    const productsGrid = document.getElementById("products-grid");
    const loadingElement = document.getElementById("products-loading");
    const emptyElement = document.getElementById("products-empty");
    const countElement = document.getElementById("products-count");

    if (!productsGrid || !loadingElement || !emptyElement || !countElement)
      return;

    loadingElement.classList.remove("hidden");
    emptyElement.classList.add("hidden");
    productsGrid.innerHTML = "";

    try {
      const filters = {
        searchTerms: query,
        pageSize: 24,
      };

      if (nutriScoreGrade) {
        filters.nutritionGrade = nutriScoreGrade;
      }

      const results = await ProductAPIService.searchProducts(filters);

      loadingElement.classList.add("hidden");

      if (results.products.length > 0) {
        productsGrid.innerHTML = results.products
          .map((product) => UITemplateService.createProductCard(product))
          .join("");

        countElement.textContent = `Found ${results.count} products for "${query}"`;
      } else {
        emptyElement.classList.remove("hidden");
        countElement.textContent = `No products found for "${query}"`;
      }

      StateManagementService.updateState({
        searchedProducts: results.products,
      });
    } catch (error) {
      console.error("Product search error:", error);

      loadingElement.classList.add("hidden");
      emptyElement.classList.remove("hidden");
      countElement.textContent = "Error searching products";

      this.showNotification(
        "Failed to search products. Please try again.",
        "error",
      );
    }
  }

  async searchProductsByCategory(category) {
    const productsGrid = document.getElementById("products-grid");
    const loadingElement = document.getElementById("products-loading");
    const emptyElement = document.getElementById("products-empty");
    const countElement = document.getElementById("products-count");

    if (!productsGrid || !loadingElement || !emptyElement || !countElement)
      return;

    loadingElement.classList.remove("hidden");
    emptyElement.classList.add("hidden");
    productsGrid.innerHTML = "";

    try {
      const results = await ProductAPIService.getProductsByCategory(category);

      loadingElement.classList.add("hidden");

      if (results.products.length > 0) {
        productsGrid.innerHTML = results.products
          .map((product) => UITemplateService.createProductCard(product))
          .join("");

        countElement.textContent = `Found ${
          results.count
        } products in ${category.replace(/_/g, " ")}`;
      } else {
        emptyElement.classList.remove("hidden");
        countElement.textContent = `No products found in ${category.replace(
          /_/g,
          " ",
        )}`;
      }

      StateManagementService.updateState({
        searchedProducts: results.products,
      });
    } catch (error) {
      console.error("Category search error:", error);

      loadingElement.classList.add("hidden");
      emptyElement.classList.remove("hidden");

      this.showNotification("Failed to load category products.", "error");
    }
  }

  async lookupBarcode(barcode) {
    const loadingElement = document.getElementById("products-loading");
    const productsGrid = document.getElementById("products-grid");
    const emptyElement = document.getElementById("products-empty");
    const countElement = document.getElementById("products-count");

    if (!loadingElement || !productsGrid || !emptyElement || !countElement)
      return;

    loadingElement.classList.remove("hidden");
    productsGrid.innerHTML = "";
    emptyElement.classList.add("hidden");

    try {
      const product = await ProductAPIService.getProductByBarcode(barcode);

      loadingElement.classList.add("hidden");

      if (product) {
        productsGrid.innerHTML = UITemplateService.createProductCard(product);
        countElement.textContent = `Found product: ${product.name}`;

        StateManagementService.updateState({
          searchedProducts: [product],
        });

        this.showProductDetail(barcode);
      } else {
        emptyElement.classList.remove("hidden");
        countElement.textContent = `No product found with barcode: ${barcode}`;
        this.showNotification("Product not found in database", "error");
      }
    } catch (error) {
      console.error("Barcode lookup error:", error);

      loadingElement.classList.add("hidden");
      emptyElement.classList.remove("hidden");

      this.showNotification("Failed to lookup barcode.", "error");
    }
  }

  async showProductDetail(barcode) {
    let product = StateManagementService.getState().searchedProducts?.find(
      (p) => p.barcode === barcode,
    );

    if (!product) {
      product = await ProductAPIService.getProductByBarcode(barcode);
    }

    if (!product) {
      this.showNotification("Product not found", "error");
      return;
    }

    const nutriScoreInfo = ProductAPIService.getNutriScoreInfo(
      product.nutritionGrade,
    );
    const novaGroupInfo = ProductAPIService.getNovaGroupInfo(product.novaGroup);

    const modal = document.createElement("div");
    modal.className =
      "fixed inset-0 bg-black/50 flex items-center justify-center z-50";
    modal.id = "product-detail-modal";

    modal.innerHTML = `
            <div class="bg-white rounded-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                ${UITemplateService.createProductDetailContent(
                  product,
                  nutriScoreInfo,
                  novaGroupInfo,
                )}
            </div>
        `;

    document.body.appendChild(modal);

    modal.querySelectorAll(".close-product-modal").forEach((button) => {
      button.addEventListener("click", () => modal.remove());
    });

    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        modal.remove();
      }
    });

    modal
      .querySelector(".add-product-to-log")
      ?.addEventListener("click", () => {
        this.logFoodToDaily(product);
        modal.remove();
      });
  }

  logFoodToDaily(product) {
    const today = StateManagementService.getTodayString();

    const foodLog = {
      type: "product",
      name: product.name,
      brand: product.brand,
      barcode: product.barcode,
      serving: "100g",
      nutrition: product.nutrition,
      loggedAt: new Date().toISOString(),
    };

    StateManagementService.logDailyNutrition(today, foodLog);

    this.showNotification(
      `${product.name} logged to your daily intake! 📝`,
      "success",
    );

    if (this.currentPage === "foodlog") {
      this.showFoodLogPage();
    }
  }

  showFoodLogPage() {
    this.toggleSections(
      [
        "search-filters-section",
        "featured-recipes-section",
        "meal-categories-section",
        "all-recipes-section",
        "meal-planning-section",
        "nutritional-insights-section",
      ],
      false,
    );

    this.renderFoodLogSection();
  }

  renderFoodLogSection() {
    let foodLogSection = document.getElementById("foodlog-section");

    if (!foodLogSection) {
      foodLogSection = document.createElement("section");
      foodLogSection.id = "foodlog-section";
      foodLogSection.className = "px-8 py-8 bg-gray-50 min-h-screen";

      const mainContent = document.getElementById("main-content");
      const footer = document.getElementById("footer");
      mainContent.insertBefore(foodLogSection, footer);
    }

    foodLogSection.style.display = "";

    const todayLog = this.getTodayLogSummary();
    const weeklyData = this.getWeeklyLogData();
    const userGoals = StateManagementService.getState().userGoals || {
      dailyCalories: 2000,
      dailyProtein: 50,
      dailyCarbs: 250,
      dailyFat: 65,
    };

    foodLogSection.innerHTML = `
            <div class="max-w-7xl mx-auto">
                <!-- Page Header -->
                <div class="bg-linear-to-r from-indigo-600 to-purple-600 rounded-2xl p-6 mb-6 text-white">
                    <div class="flex items-center justify-between">
                        <div>
                            <h2 class="text-2xl font-bold mb-2">
                                <i class="fa-solid fa-clipboard-list mr-2"></i>
                                Daily Food Log
                            </h2>
                            <p class="opacity-90">Track and monitor your daily nutrition intake</p>
                        </div>
                        <div class="text-right">
                            <p class="text-sm opacity-80">Today</p>
                            <p class="text-xl font-bold">${new Date().toLocaleDateString(
                              "en-US",
                              {
                                weekday: "long",
                                month: "short",
                                day: "numeric",
                              },
                            )}</p>
                        </div>
                    </div>
                </div>
                
                <!-- Today's Summary with Progress -->
                <div id="foodlog-today-section" class="bg-white rounded-2xl p-6 mb-6 border-2 border-gray-200">
                    <h3 class="text-lg font-bold text-gray-900 mb-4">
                        <i class="fa-solid fa-fire text-orange-500 mr-2"></i>
                        Today's Nutrition
                    </h3>
                    
                    <!-- Progress Bars -->
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                        ${this.renderNutritionProgress(
                          "Calories",
                          todayLog.totalCalories,
                          userGoals.dailyCalories,
                          "kcal",
                          "emerald",
                        )}
                        ${this.renderNutritionProgress(
                          "Protein",
                          todayLog.totalProtein,
                          userGoals.dailyProtein,
                          "g",
                          "blue",
                        )}
                        ${this.renderNutritionProgress(
                          "Carbs",
                          todayLog.totalCarbs,
                          userGoals.dailyCarbs,
                          "g",
                          "amber",
                        )}
                        ${this.renderNutritionProgress(
                          "Fat",
                          todayLog.totalFat,
                          userGoals.dailyFat,
                          "g",
                          "purple",
                        )}
                    </div>
                    
                    <!-- Logged Items -->
                    <div class="border-t border-gray-200 pt-4">
                        <div class="flex items-center justify-between mb-3">
                            <h4 class="text-sm font-semibold text-gray-700">Logged Items (${
                              todayLog.meals?.length || 0
                            })</h4>
                            ${
                              todayLog.meals?.length > 0
                                ? `
                                <button id="clear-foodlog" class="text-red-500 hover:text-red-600 text-sm font-medium">
                                    <i class="fa-solid fa-trash mr-1"></i>Clear All
                                </button>
                            `
                                : ""
                            }
                        </div>
                        
                        ${this.renderLoggedItemsList(todayLog.meals || [])}
                    </div>
                </div>
                
                <!-- Weekly Overview -->
                <div class="bg-white rounded-2xl p-6 mb-6 border-2 border-gray-200">
                    <h3 class="text-lg font-bold text-gray-900 mb-4">
                        <i class="fa-solid fa-calendar-week text-indigo-500 mr-2"></i>
                        Weekly Overview
                    </h3>
                    
                    <div class="grid grid-cols-7 gap-2">
                        ${weeklyData
                          .map(
                            (day) => `
                            <div class="text-center ${
                              day.isToday ? "bg-indigo-100 rounded-xl" : ""
                            }">
                                <p class="text-xs text-gray-500 mb-1">${
                                  day.dayName
                                }</p>
                                <p class="text-sm font-medium text-gray-900">${
                                  day.date
                                }</p>
                                <div class="mt-2 ${
                                  day.calories > 0
                                    ? "text-emerald-600"
                                    : "text-gray-300"
                                }">
                                    <p class="text-lg font-bold">${
                                      day.calories
                                    }</p>
                                    <p class="text-xs">kcal</p>
                                </div>
                                ${
                                  day.itemCount > 0
                                    ? `<p class="text-xs text-gray-400 mt-1">${day.itemCount} items</p>`
                                    : ""
                                }
                            </div>
                        `,
                          )
                          .join("")}
                    </div>
                </div>
                
                <!-- Quick Stats -->
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div class="bg-white rounded-xl p-4 border-2 border-gray-200">
                        <div class="flex items-center gap-3">
                            <div class="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                                <i class="fa-solid fa-chart-line text-emerald-600 text-xl"></i>
                            </div>
                            <div>
                                <p class="text-sm text-gray-500">Weekly Average</p>
                                <p class="text-xl font-bold text-gray-900">${
                                  weeklyData.reduce(
                                    (sum, day) => sum + day.calories,
                                    0,
                                  ) > 0
                                    ? Math.round(
                                        weeklyData.reduce(
                                          (sum, day) => sum + day.calories,
                                          0,
                                        ) / 7,
                                      )
                                    : 0
                                } kcal</p>
                            </div>
                        </div>
                    </div>
                    
                    <div class="bg-white rounded-xl p-4 border-2 border-gray-200">
                        <div class="flex items-center gap-3">
                            <div class="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                                <i class="fa-solid fa-utensils text-blue-600 text-xl"></i>
                            </div>
                            <div>
                                <p class="text-sm text-gray-500">Total Items This Week</p>
                                <p class="text-xl font-bold text-gray-900">${weeklyData.reduce(
                                  (sum, day) => sum + day.itemCount,
                                  0,
                                )} items</p>
                            </div>
                        </div>
                    </div>
                    
                    <div class="bg-white rounded-xl p-4 border-2 border-gray-200">
                        <div class="flex items-center gap-3">
                            <div class="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                                <i class="fa-solid fa-bullseye text-purple-600 text-xl"></i>
                            </div>
                            <div>
                                <p class="text-sm text-gray-500">Days On Goal</p>
                                <p class="text-xl font-bold text-gray-900">${
                                  weeklyData.filter(
                                    (day) =>
                                      day.calories > 0 &&
                                      day.calories >=
                                        userGoals.dailyCalories * 0.8 &&
                                      day.calories <=
                                        userGoals.dailyCalories * 1.2,
                                  ).length
                                } / 7</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

    this.setupFoodLogListeners();
  }

  renderNutritionProgress(label, current, goal, unit, color) {
    const percentage = Math.min(Math.round((current / goal) * 100), 100);
    const isOverGoal = current > goal;

    return `
            <div class="bg-gray-50 rounded-xl p-4">
                <div class="flex items-center justify-between mb-2">
                    <span class="text-sm font-medium text-gray-700">${label}</span>
                    <span class="text-xs ${
                      isOverGoal ? "text-red-500" : `text-${color}-600`
                    }">${percentage}%</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2.5 mb-2">
                    <div class="h-2.5 rounded-full ${
                      isOverGoal ? "bg-red-500" : `bg-${color}-500`
                    }" style="width: ${percentage}%"></div>
                </div>
                <div class="flex items-center justify-between text-xs">
                    <span class="font-bold ${
                      isOverGoal ? "text-red-600" : `text-${color}-600`
                    }">${current} ${unit}</span>
                    <span class="text-gray-400">/ ${goal} ${unit}</span>
                </div>
            </div>
        `;
  }

  renderLoggedItemsList(meals) {
    if (meals.length === 0) {
      return `
                <div class="text-center py-12">
                    <div class="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <i class="fa-solid fa-utensils text-gray-300 text-3xl"></i>
                    </div>
                    <p class="text-gray-500 font-medium mb-2">No food logged today</p>
                    <p class="text-gray-400 text-sm mb-4">Start tracking your nutrition by logging meals or scanning products</p>
                    <div class="flex justify-center gap-3">
                        <a href="#meals" class="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all">
                            <i class="fa-solid fa-plus"></i>
                            Browse Recipes
                        </a>
                        <a href="/products" class="nav-link inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all">
                            <i class="fa-solid fa-barcode"></i>
                            Scan Product
                        </a>
                    </div>
                </div>
            `;
    }

    return `
            <div class="space-y-3 max-h-96 overflow-y-auto">
                ${meals
                  .map(
                    (meal, index) => `
                    <div class="flex items-center justify-between bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-all">
                        <div class="flex items-center gap-4">
                            ${
                              meal.type === "meal" && meal.thumbnail
                                ? `
                                <img src="${meal.thumbnail}" alt="${meal.name}" class="w-14 h-14 rounded-xl object-cover"/>
                            `
                                : `
                                <div class="w-14 h-14 ${
                                  meal.type === "product"
                                    ? "bg-blue-100"
                                    : "bg-emerald-100"
                                } rounded-xl flex items-center justify-center">
                                    <i class="fa-solid fa-${
                                      meal.type === "product"
                                        ? "box"
                                        : "utensils"
                                    } ${
                                      meal.type === "product"
                                        ? "text-blue-600"
                                        : "text-emerald-600"
                                    } text-xl"></i>
                                </div>
                            `
                            }
                            <div>
                                <p class="font-semibold text-gray-900">${
                                  meal.name
                                }</p>
                                <p class="text-sm text-gray-500">
                                    ${
                                      meal.type === "meal"
                                        ? `${meal.servings} serving${
                                            meal.servings !== 1 ? "s" : ""
                                          }`
                                        : meal.brand ||
                                          meal.serving ||
                                          "Product"
                                    }
                                    <span class="mx-1">•</span>
                                    <span class="${
                                      meal.type === "product"
                                        ? "text-blue-600"
                                        : "text-emerald-600"
                                    }">${
                                      meal.type === "product"
                                        ? "Product"
                                        : "Recipe"
                                    }</span>
                                </p>
                                <p class="text-xs text-gray-400 mt-1">${new Date(
                                  meal.loggedAt,
                                ).toLocaleTimeString("en-US", {
                                  hour: "numeric",
                                  minute: "2-digit",
                                })}</p>
                            </div>
                        </div>
                        <div class="flex items-center gap-4">
                            <div class="text-right">
                                <p class="text-lg font-bold text-emerald-600">${
                                  meal.nutrition?.calories || 0
                                }</p>
                                <p class="text-xs text-gray-500">kcal</p>
                            </div>
                            <div class="hidden md:flex gap-2 text-xs text-gray-500">
                                <span class="px-2 py-1 bg-blue-50 rounded">${
                                  meal.nutrition?.protein || 0
                                }g P</span>
                                <span class="px-2 py-1 bg-amber-50 rounded">${
                                  meal.nutrition?.carbs || 0
                                }g C</span>
                                <span class="px-2 py-1 bg-purple-50 rounded">${
                                  meal.nutrition?.fat || 0
                                }g F</span>
                            </div>
                            <button class="remove-foodlog-item text-gray-400 hover:text-red-500 transition-all p-2" data-index="${index}">
                                <i class="fa-solid fa-trash-can"></i>
                            </button>
                        </div>
                    </div>
                `,
                  )
                  .join("")}
            </div>
        `;
  }

  getWeeklyLogData() {
    const dailyLog = StateManagementService.getState().dailyLog || {};
    const today = new Date();
    const weekData = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const dateString = date.toISOString().split("T")[0];
      const dayLog = dailyLog[dateString] || {
        totalCalories: 0,
        meals: [],
      };

      weekData.push({
        dayName: date.toLocaleDateString("en-US", { weekday: "short" }),
        date: date.getDate(),
        calories: dayLog.totalCalories || 0,
        itemCount: dayLog.meals?.length || 0,
        isToday: i === 0,
      });
    }

    return weekData;
  }

  setupFoodLogListeners() {
    document.getElementById("clear-foodlog")?.addEventListener("click", () => {
      Swal.fire({
        title: "Clear Today's Log?",
        text: "This will remove all logged food items for today.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes, clear it!",
        cancelButtonText: "Cancel",
        confirmButtonColor: "#ef4444",
        cancelButtonColor: "#6b7280",
        focusCancel: true,
        customClass: {
          confirmButton: "swal2-confirm-custom",
          cancelButton: "swal2-cancel-custom",
        },
      }).then((result) => {
        if (result.isConfirmed) {
          this.clearTodayLog();
          this.showFoodLogPage();

          Swal.fire({
            title: "Cleared!",
            text: "Today's food log has been cleared.",
            icon: "success",
            timer: 3000,
            showConfirmButton: false,
          });
        }
      });
    });

    document.querySelectorAll(".remove-foodlog-item").forEach((button) => {
      button.addEventListener("click", () => {
        const index = parseInt(button.dataset.index);
        this.removeLoggedItem(index);
        this.showFoodLogPage();
      });
    });
  }

  getTodayLogSummary() {
    const today = StateManagementService.getTodayString();
    const dailyLog = StateManagementService.getState().dailyLog || {};

    return (
      dailyLog[today] || {
        totalCalories: 0,
        totalProtein: 0,
        totalCarbs: 0,
        totalFat: 0,
        meals: [],
      }
    );
  }

  removeLoggedItem(index) {
    const today = StateManagementService.getTodayString();
    const dailyLog = StateManagementService.getState().dailyLog || {};

    if (!dailyLog[today] || !dailyLog[today].meals[index]) return;

    const meal = dailyLog[today].meals[index];

    dailyLog[today].totalCalories -= meal.nutrition?.calories || 0;
    dailyLog[today].totalProtein -= meal.nutrition?.protein || 0;
    dailyLog[today].totalCarbs -= meal.nutrition?.carbs || 0;
    dailyLog[today].totalFat -= meal.nutrition?.fat || 0;

    dailyLog[today].totalCalories = Math.max(0, dailyLog[today].totalCalories);
    dailyLog[today].totalProtein = Math.max(0, dailyLog[today].totalProtein);
    dailyLog[today].totalCarbs = Math.max(0, dailyLog[today].totalCarbs);
    dailyLog[today].totalFat = Math.max(0, dailyLog[today].totalFat);

    dailyLog[today].meals.splice(index, 1);

    StateManagementService.updateState({ dailyLog: dailyLog }, true);

    this.showNotification("Item removed from log", "info");
  }

  clearTodayLog() {
    const today = StateManagementService.getTodayString();
    const dailyLog = StateManagementService.getState().dailyLog || {};

    dailyLog[today] = {
      totalCalories: 0,
      totalProtein: 0,
      totalCarbs: 0,
      totalFat: 0,
      meals: [],
    };

    StateManagementService.updateState({ dailyLog: dailyLog }, true);
  }

  showNotification(message, type = "info") {
    const typeColors = {
      success: "bg-emerald-500",
      error: "bg-red-500",
      info: "bg-blue-500",
      warning: "bg-amber-500",
    };

    const toast = document.createElement("div");
    toast.className = `fixed bottom-4 right-4 ${typeColors[type]} text-white px-6 py-3 rounded-lg shadow-lg z-50 toast-notification`;
    toast.textContent = message;

    document.body.appendChild(toast);

    setTimeout(() => toast.remove(), 3000);
  }
}

let nutriPlanApp = null;

document.addEventListener("DOMContentLoaded", () => {
  console.log("Initializing App");

  setTimeout(() => {
    try {
      nutriPlanApp = new NutritionRecipeApp();
      window.nutriPlanApp = nutriPlanApp;
      console.log("initialized successfully");
    } catch (error) {
      console.error("Failed to initialize:", error);
      showErrorFallback(error);
    }
  }, 100);
});
