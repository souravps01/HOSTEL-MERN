import { useEffect, useState } from "react";
// Import Chart.js modules and components for the Doughnut chart
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from "react-chartjs-2";

// Register the required Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend);

// This is the List component, which displays unpaid invoices.
const List = () => {
  // State to hold the list of invoices.
  // Initial state is a hardcoded list, which will be replaced by fetched data.
  const [invoiceList, setInvoiceList] = useState([
    {
      title: "Mess bill",
      date: "20-5-2023",
      amount: "Rs. 5000",
      status: "pending",
    },
    {
      title: "academic fee",
      date: "20-5-2023",
      amount: "Rs. 10000",
      status: "pending",
    },
  ]);

  // useEffect hook to fetch invoice data from the backend.
  // The empty dependency array `[]` ensures this effect runs only once on component mount,
  // preventing an infinite loop that was caused by the previous dependency array `[invoiceList.length]`.
  useEffect(() => {
    // Get the student object from local storage.
    let student = JSON.parse(localStorage.getItem("student"));
    
    // Check if a student object exists before making the API call
    if (student?._id) {
        fetch("http://localhost:3000/api/invoice/student", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          // Send the student's _id to the backend.
          body: JSON.stringify({ student: student._id }),
        })
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            let invoices = data.invoices;
            let list = [];
            // Loop through the fetched invoices and format them.
            invoices.forEach((invoice) => {
              if (invoice.status.toLowerCase() === "pending") {
                let date = new Date(invoice.date);
                invoice.date = date.toLocaleDateString("en-US", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                });
                list.push({
                  title: invoice.title,
                  amount: "Rs. " + invoice.amount,
                  status: invoice.status,
                  date: invoice.date,
                });
              }
            });
            // Update the state with the new list of invoices.
            setInvoiceList(list);
          }
        })
        .catch(error => {
          console.error("Error fetching invoices:", error);
        });
    } else {
        console.log("No student data found in localStorage.");
    }
  }, []);

  return (
    <div className="w-full max-w-md p-4 rounded-lg shadow sm:p-8 bg-neutral-950 drop-shadow-xl overflow-y-auto max-h-70">
      <div className="flex items-center justify-between mb-4">
        <h5 className="text-xl font-bold leading-none text-white">
          Unpaid Invoices
        </h5>
      </div>
      <div className="flow-root">
        <ul role="list" className="divide-y divide-gray-700">
          {/* Map through the invoiceList to render each invoice item. 
          The 'key' prop is now correctly set to the index of the array,
          providing a unique identifier for each list item. */}
          {invoiceList.map((invoice, index) => (
            <li className="py-3 sm:py-4" key={index}>
              <div className="flex items-center space-x-4">
                <div className="flex-shrink-0 text-white">
                  {invoice.status.toLowerCase() === "pending" ? (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={2}
                      stroke="currentColor"
                      className="w-8 h-8"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={2}
                      stroke="currentColor"
                      className="w-8 h-8"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M4.5 12.75l6 6 9-13.5"
                      />
                    </svg>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate text-white">
                    {invoice.title}
                  </p>
                  <p className="text-sm truncate text-gray-400">
                    {invoice.date}
                  </p>
                </div>
                <div className="flex flex-col items-center text-base font-semibold text-white">
                  {invoice.amount}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

// This is the Home component, the main dashboard page.
function Home() {
  // Get the student object from local storage at the start of the component's render.
  const [student, setStudent] = useState(null);

  // A state variable to store the number of days off for the attendance chart.
  const [daysOff, setDaysOff] = useState(0);

  // A function to fetch attendance data from the backend.
  const getAttendance = async () => {
    // We can use the 'student' state variable directly here.
    if (student?._id) {
      try {
        const res = await fetch("http://localhost:3000/api/attendance/get", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ student: student._id }),
        });
        const data = await res.json();
        if (data.success) {
          let daysOffCount = 0;
          data.attendance.map((day) => {
            if (day.status === "absent") {
              daysOffCount++;
            }
          });
          setDaysOff(daysOffCount);
        } else {
          console.error("Error fetching attendance data:", data.message);
        }
      } catch (error) {
        console.error("Failed to fetch attendance:", error);
      }
    } else {
      console.log("Student ID not available for attendance fetch.");
    }
  };

  // This useEffect runs once on mount to populate the student state
  // and then fetches the attendance.
  useEffect(() => {
    const studentData = JSON.parse(localStorage.getItem("student"));
    if (studentData) {
      setStudent(studentData);
    }
  }, []);

  // This useEffect runs when the student state is updated to fetch attendance.
  useEffect(() => {
    getAttendance();
  }, [student]);

  // Chart data setup
  const labels = ["Days off", "Days present"];
  let totalDays = new Date().getDate();

  return (
    <div className="w-full h-screen flex items-center justify-center flex-col gap-5 max-h-screen overflow-y-auto pt-64 lg:pt-0 md:pt-64 sm:pt-96">
      {/* The fix for the TypeError is here. We use optional chaining (student?.name)
          to safely access the 'name' property only if 'student' is not null or undefined. */}
      {student ? (
        <h1 className="text-white font-bold text-5xl text-center">
          Welcome <span className="text-blue-500">{student.name}!</span>
        </h1>
      ) : (
        <h1 className="text-white font-bold text-5xl text-center">
          Loading...
        </h1>
      )}
      
      <div className="flex gap-5 w-full justify-center flex-wrap">
        <List />
        <div className="flex flex-col items-center bg-neutral-950 rounded-xl shadow-xl p-5">
          <span className="text-white text-xl">Attendance</span>
          <Doughnut
            datasetIdKey="id"
            data={{
              labels,
              datasets: [
                {
                  label: "days",
                  data: [daysOff, totalDays - daysOff],
                  backgroundColor: ["#F26916", "#1D4ED8"],
                  barThickness: 50,
                  borderColor: "rgba(0,0,0,0)",
                  hoverOffset: 10,
                },
              ],
            }}
          />
        </div>
      </div>
    </div>
  );
}

export default Home;
