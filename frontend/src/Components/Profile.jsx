import React, { useState, useContext, useEffect } from 'react';
import { UserContext } from '../contexts/UserContext';
import Header from './Header';
import { useNavigate } from 'react-router-dom';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, Title, Tooltip, Legend, ArcElement } from 'chart.js';

ChartJS.register(Title, Tooltip, Legend, ArcElement);

const Profile = () => {
  const loggedData = useContext(UserContext);
  // local guards to avoid accessing nested undefined properties
  const userId = loggedData?.loggedUser?.userid;
  const token = loggedData?.loggedUser?.token;
  const userName = loggedData?.loggedUser?.name;
  /*const [userPhysics, setPhysicalInfo] = useState({
    height: "",
    weight: "",
    bmi: ""
  }); */
   
  const navigate=useNavigate();
  const handleChatClick = () => {
    navigate('/chat'); // Replace with the actual path for the chat page
  };

  const handleProfileClick = () => {
    navigate('/userinfo'); // Replace with the actual path for the profile page
  };
  const [weight, setWeight] = useState(null);
  const [waterIntake, setWaterIntake] = useState(0);
  const [waterGoal, setWaterGoal] = useState(0);

  const [profilePhoto, setProfilePhoto] = useState(""); // Profile photo state
  const [calorieIntake, setCalorieIntake] = useState(0);
  const [items, setItems] = useState([]);
  const [calorieGoal, setCalorieGoal]=useState(2000);
  const [editingCalorie, setEditingCalorie] = useState(false);
  const [newCalorieValue, setNewCalorieValue] = useState(calorieGoal);
  
  const [date, setDate] = useState(new Date());
  const SERVER_BASE = import.meta.env.VITE_SERVER_BASE || 'http://localhost:8000';
  
  let [total, setTotal] = useState({
    totalCaloreis:0,
    totalProtein:0,
    totalCarbs:0,
    totalFats:0,
    totalFiber:0
  });
  
  useEffect(() => {
    // Fetch user info to get weight and set water goal
    if (!userId || !token) return;
    fetch(`${SERVER_BASE}/userinfo/${userId}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      }
    })
    .then(response => {
      if (!response.ok) throw new Error('Failed to fetch user info');
      return response.json();
    })
    .then(data => {
      if (data.weight) {
        setWeight(Number(data.weight));
        setWaterGoal(Number(data.weight) * 0.03); // Calculate water goal
      }
      if (data.dailyCalorieRequirement) {
        setCalorieGoal(Number(data.dailyCalorieRequirement)); // Set calorie goal
        setNewCalorieValue(Number(data.dailyCalorieRequirement));
      }
    })
    .catch(error => {
      console.error('Error fetching user info:', error);
    });
  }, [userId, token]);
  
  // Fetch profile photo when component mounts or when userId changes
  useEffect(() => {
    if (userId && token) {
      fetch(`${SERVER_BASE}/upload_profile_photo/${userId}`, {
        method: 'GET',
        headers: {
          "Authorization": `Bearer ${token}`,
        }
      })
      .then(response => response.json())
      .then(data => {
        if (data.image) {
          setProfilePhoto(data.image);  // Set the base64 image data
        } else {
          console.log('No profile photo found');
        }
      })
      .catch(error => {
        console.error('Error fetching profile photo:', error);
      });
    }
  }, [userId, token]);

  function calculateTotal() {
    let totalCopy = {
      totalCaloreis: 0,
      totalProtein: 0,
      totalCarbs: 0,
      totalFats: 0,
      totalFiber: 0
    };
    items.forEach((item) => {
      totalCopy.totalCaloreis += item.details.calories;
      totalCopy.totalProtein += item.details.protein;
      totalCopy.totalCarbs += item.details.carbohydrates;
      totalCopy.totalFats += item.details.fat;
      totalCopy.totalFiber += item.details.fiber;
    });
    setTotal(totalCopy);
    setCalorieIntake(totalCopy.totalCaloreis);
  }
  const caloriePercenatge=((calorieIntake/calorieGoal)*100).toFixed(2);
  
  useEffect(() => {
    if (!userId || !token) return;
  // backend expects eatenDate as dd-mm-yyyy
  const pad = (n) => String(n).padStart(2, '0');
  const d = date.getDate();
  const m = date.getMonth() + 1;
  const y = date.getFullYear();
  const backendDate = `${pad(d)}-${pad(m)}-${y}`;

    fetch(`${SERVER_BASE}/track/${userId}/${encodeURIComponent(backendDate)}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      }
    })
    .then((response) => {
      if (!response.ok) throw new Error('Failed to fetch tracked items');
      return response.json();
    })
    .then((data) => {
      setItems(Array.isArray(data) ? data : []);
    })
    .catch((err) => {
      console.log(err);
    });
  }, [date, userId, token]);

  useEffect(() => { calculateTotal(); }, [items]); 
 
  useEffect(() => {
    if (!userId || !token) return;
    const currentDate = new Date().toISOString().split('T')[0];

    fetch(`${SERVER_BASE}/water_intake/${userId}/${currentDate}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      }
    })
    .then(response => {
      if (!response.ok) throw new Error('Failed to fetch water intake');
      return response.json();
    })
    .then(data => {
      setWaterIntake(Number(data.waterConsumed || 0));
    })
    .catch(error => {
      console.error('Error fetching water intake:', error);
    });
  }, [userId, token]);
  
  const handleAddGlass = () => {
    setWaterIntake(prevIntake => {
      const newIntake = Number(prevIntake || 0) + 0.2; // Adding 200 ml (0.2 liters)
      return newIntake > waterGoal ? waterGoal : newIntake;
    });

    const currentDate = new Date().toISOString().split('T')[0];

    fetch(`${SERVER_BASE}/water_intake`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userId: userId,
        date: currentDate,
        waterConsumed: 0.2,
      }),
    })
    .then(response => response.json())
    .then(data => {
      console.log('Water intake updated in DB:', data);
    })
    .catch(error => {
      console.error('Error updating water intake:', error);
    });
  };
  

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const formData = new FormData();
      formData.append('image', file);
  formData.append('userId', userId);
  
      // Send the image as FormData
      fetch(`${SERVER_BASE}/upload_profile_photo`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      })
      .then(response => response.json())
      .then(data => {
        console.log('Image uploaded successfully:', data);
      })
      .catch(error => {
        console.error('Error uploading image:', error);
      });
    }
  };
  
  const chartData = {
    labels: ['Protein', 'Carbohydrates', 'Fats', 'Fiber'],
    datasets: [{
      label: 'Daily Macronutrient Intake',
      data: [total.totalProtein, total.totalCarbs, total.totalFats, total.totalFiber],
      backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#2AAA8A'],
      hoverOffset: 4,
    }],
   
  };

  const handleWaterIntakeChange = (event) => {
    const newWaterIntake = event.target.value;
    setWaterIntake(newWaterIntake);

    // Send the water intake data to the backend
    const isoDate = new Date().toISOString().split('T')[0];
    fetch(`${SERVER_BASE}/water_intake`, {
      method: 'POST',
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        userId: userId,
        date: isoDate,
        waterConsumed: Number(newWaterIntake)
      })
    })
    .then(response => response.json())
    .then(data => {
      console.log('Water intake logged:', data);
    })
    .catch(error => {
      console.error('Error logging water intake:', error);
    });
  };

  return (
    <section>
      <Header />
<div className="profile-container" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', padding: '20px', maxWidth: '1400px', margin: '0 auto' }}>
        {/* Left Container - Profile Photo, Name, Edit Profile */}
        <div className="profile-left">
          <div className="profile-photo">
            <img src={profilePhoto ? `data:image/jpeg;base64,${profilePhoto}` : "https://via.placeholder.com/150"} 
               alt="Profile" />
          <div className="profile-upload" onClick={() => document.getElementById('fileInput').click()}>
            +
          </div>
          <input 
            type="file" 
            id="fileInput" 
            onChange={handlePhotoUpload} 
            style={{ display: 'none' }} 
          />
          </div>
          <h6>Be your own reason to smile: A smile can be a great defense against a difficult day</h6>
          <div className="profile-details">
            <h3>{userName || 'User'}</h3>
            <div className="btn-group">
            <button className="edit-profile" onClick={handleProfileClick}>Profile</button>
            </div>
          </div>
        </div>

        <div className='set-goal'>
          <h3>Today's Journey</h3>
          <p> Calories consumed :{calorieIntake } cal</p>
          <p>
            Calorie Goal : {calorieGoal} cal {' '}
            {editingCalorie ? (
              <span>
                <input type="number" value={newCalorieValue} onChange={(e)=>setNewCalorieValue(e.target.value)} style={{width: '100px'}} />
                <button onClick={async()=>{
                  // Save new calorie goal
                  try{
                    const resp = await fetch(`${SERVER_BASE}/userinfo`,{
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                      body: JSON.stringify({ userId, dailyCalorieRequirement: Number(newCalorieValue) })
                    });
                    if (!resp.ok) throw new Error('Failed to save calorie goal');
                    const updated = await resp.json();
                    if (updated && updated.dailyCalorieRequirement) {
                      setCalorieGoal(Number(updated.dailyCalorieRequirement));
                      setNewCalorieValue(Number(updated.dailyCalorieRequirement));
                    }
                    setEditingCalorie(false);
                  } catch(err){ console.error('Error saving calorie goal', err); alert('Failed to save calorie goal'); }
                }}>Save</button>
                <button onClick={()=>{ setEditingCalorie(false); setNewCalorieValue(calorieGoal); }}>Cancel</button>
              </span>
            ) : (
              <button onClick={()=>setEditingCalorie(true)}>Edit</button>
            )}
          </p>
          <p> You have reached {caloriePercenatge}% of Your Daily goal</p>
          <progress value={caloriePercenatge} max="100">{caloriePercenatge}%</progress>

        </div>

          <div className="profile-chart">
            <h3>Daily Calorie Intake</h3>
            <input type="date" onChange={(event) => { setDate(new Date(event.target.value)); }} />
            <div className="chart-placeholder" style={{ height: '270px' }}>
              <Pie data={chartData}  />
            </div>
          </div>
        </div>
        <div className="water-monitor">
      <h3>Water Intake</h3>
      <p>Your Water Goal: {waterGoal.toFixed(2)} liters</p>
      <p>Water Consumed: {waterIntake.toFixed(2)} liters</p>

      {/* "One Glass" button to add 200 ml to the water intake */}
      <button onClick={handleAddGlass}>Add One Glass (200ml)</button>
    </div>
    </section>
  );
};

export default Profile;

/* const handleSubmit = (e) => {
    e.preventDefault();

    const physicalData = {
      userId: loggedData.loggedUser.userid,
      weight: userPhysics.weight,
      height: userPhysics.height,
      bmi: userPhysics.bmi,
    };

    console.log("Data to be sent:", physicalData);
    fetch("http://localhost:8000/physical_info", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${loggedData.loggedUser.token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(physicalData)
    })
    .then((response) => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    })
    .then((data) => {
      console.log("Data posted successfully:", data);
      alert("Physical info submitted successfully!");
    })
    .catch((error) => {
      console.error("Error posting data:", error);
      if (error.response) {
        console.error("Response data:", error.response.data);
      }
      alert("Failed to submit physical info!");
    });
  }; */
   