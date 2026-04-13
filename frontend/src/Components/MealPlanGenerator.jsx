import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import '../styles.css'; // Import the CSS file
import { UserContext } from '../contexts/UserContext';

const MealPlanGenerator = () => {
  const { loggedUser } = useContext(UserContext); // Destructure to get loggedUser from context
  const [userData, setUserData] = useState(null);
  const [mealPlan, setMealPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch user data from the database when loggedUser is available
  useEffect(() => {
    const fetchUserData = async () => {
      if (!loggedUser?.userid) {
        console.error("User ID is not available");
        return;
      }

      try {
        const SERVER_BASE = import.meta.env.VITE_SERVER_BASE || 'http://localhost:8000';
        const response = await axios.get(`${SERVER_BASE}/userinfo/${loggedUser.userid}`, {
          headers: {
            Authorization: loggedUser?.token ? `Bearer ${loggedUser.token}` : undefined,
          },
        });
        setUserData(response.data);
      } catch (err) {
        console.error('Failed to fetch user data', err);
        setError('Failed to fetch user data');
      }
    };

    if (loggedUser?.userid) {
      fetchUserData();
    }
  }, [loggedUser]);

  // Generate meal plan once userData is fetched
  useEffect(() => {
    const generateMealPlan = async () => {
      if (!userData) return;

      setLoading(true);
      setError(null);

      const { age, weight, height, gender, activityLevel, numOfMeals, dietPreference, healthSpec } = userData;

      // Calculate BMR
      let bmr;
      if (gender === 'male') {
        bmr = 88.362 + 13.397 * weight + 4.799 * height - 5.677 * age;
      } else if (gender === 'female') {
        bmr = 447.593 + 9.247 * weight + 3.098 * height - 4.330 * age;
      }

      const calories = Math.round(bmr * activityLevel);
      const totalMeals = numOfMeals * 7; // Fetch enough meals for a week

      try {
        const SERVER_BASE = import.meta.env.VITE_SERVER_BASE || 'http://localhost:8000';

        // Validate numeric params
        const totalMealsNum = Number.isFinite(Number(totalMeals)) ? Number(totalMeals) : 7;
        const caloriesNum = Number.isFinite(Number(calories)) ? Number(calories) : undefined;

        const body = {
          dietPreference: dietPreference || '',
          calories: caloriesNum,
          totalMeals: totalMealsNum,
          healthSpec: healthSpec || undefined,
        };

        const response = await axios.post(`${SERVER_BASE}/generateMeal`, body, {
          headers: {
            Authorization: loggedUser?.token ? `Bearer ${loggedUser.token}` : undefined,
          },
        });

        setMealPlan(response.data.hits);
      } catch (error) {
        const serverMessage = error?.response?.data?.message || error?.message || 'Failed to fetch meal plan';
        setError(serverMessage);
        console.error('Error fetching meal plan:', error, 'server message:', serverMessage);
      } finally {
        setLoading(false);
      }
    };

    if (userData) {
      generateMealPlan();
    }
  }, [userData]);

  return (
    <div className="meal-plan-container">
      <h1>Meal Plan Generator</h1>

      <div id="mealPlanDisplay">
        {loading && <p>Loading...</p>}
        {error && <p>{error}</p>}
        {mealPlan && (
          <table>
            <thead>
              <tr>
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => (
                  <th key={day}>{day}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: userData.numOfMeals }).map((_, i) => (
                <tr key={i}>
                  {mealPlan.slice(i * 7, i * 7 + 7).map((meal, j) => (
                    <td key={j}>
                      <h3>{meal.recipe.label}</h3>
                      <img src={meal.recipe.image} alt={meal.recipe.label} style={{ width: '100%', maxWidth: '200px' }} />
                      <a href={meal.recipe.url} target="_blank" rel="noopener noreferrer">
                        View Recipe
                      </a>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default MealPlanGenerator;
