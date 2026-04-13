import { useEffect, useRef, useState } from "react"
import { UserContext } from "../contexts/UserContext"
import { useContext } from "react"
import Header from './Header'
import Footer from "./Footer"

export default function Diet()
{

    let loggedData = useContext(UserContext)
    console.log(loggedData);
    const [items,setItems] = useState([]);

    const [date,setDate] = useState(new Date())

    let [total,setTotal] = useState({
        totalCalories:0,
        totalProtein:0,
        totalCarbs:0,
        totalFats:0,
        totalFiber:0
    })


    useEffect(()=>{
        const SERVER_BASE = import.meta.env.VITE_SERVER_BASE || 'http://localhost:8000';
            if (!loggedData || !loggedData.loggedUser) return;
            const token = loggedData.loggedUser.token;
            const userId = loggedData.loggedUser.userid;
            const d = date.getDate();
            const m = date.getMonth() + 1;
            const y = date.getFullYear();
            const pad = (n) => String(n).padStart(2, '0');
            const backendDate = `${pad(d)}-${pad(m)}-${y}`;

            fetch(`${SERVER_BASE}/track/${userId}/${encodeURIComponent(backendDate)}`,{
                method:"GET",
                headers:{
                    Authorization: token ? `Bearer ${token}` : undefined
                }
            })
            .then((response)=>{
                if (!response.ok) throw new Error('Failed to fetch diet items');
                return response.json();
            })
            .then((data)=>{
                setItems(Array.isArray(data) ? data : []);
            })
            .catch((err)=>{
                console.log(err);
            })

    },[date])


    useEffect(()=>{
        calculateTotal();
    },[items])


    function calculateTotal()
    {

        let totalCopy = {
            totalCalories:0,
            totalProtein:0,
            totalCarbs:0,
            totalFats:0,
            totalFiber:0
        };

        items.forEach((item)=>{
            totalCopy.totalCalories += item.details.calories;
            totalCopy.totalProtein += item.details.protein;
            totalCopy.totalCarbs += item.details.carbohydrates;
            totalCopy.totalFats += item.details.fat;
            totalCopy.totalFiber += item.details.fiber;

        })

        setTotal(totalCopy);


    }
    
    

    return (
        
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Header />
 <section className="diet-container" style={{ flex: '1', maxWidth: '100%', padding: '20px', margin: '0 auto' }}>
                <input
                    type="date"
                    onChange={(event) => {
                        setDate(new Date(event.target.value));
                    }}
                />

                {items.map((item) => (
                    <div className="item" key={item._id}>
                        <h3>{item.foodName} ({item.details.calories} cal for {item.quantity}g)</h3>
                        <p>Protein {item.details.protein}g, Carbs {item.details.carbohydrates}g, Fats {item.details.fat}g, Fiber {item.details.fiber}g</p>
                    </div>
                ))}

                <div className="item">
                    <h3>{total.totalCalories} cal</h3>
                    <p>Protein {(total.totalProtein).toFixed(2)}g, Carbs {total.totalCarbs}g, Fats {(total.totalFats).toFixed(2)}g, Fiber {(total.totalFiber).toFixed(2)}g</p>
                </div>
            </section>
            <Footer className="dashboard-footer" />
        </div>
        
    )

}