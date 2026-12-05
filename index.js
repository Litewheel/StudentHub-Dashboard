const studentInput = document.querySelector(".student-name");
const studentCourse = document.querySelector(".student-course");
const studentEmail = document.querySelector(".student-email");
const button = document.querySelector(".submit");
const studentList = document.querySelector(".student-list");
const feedbackMsg = document.querySelector(".feedbackMsg");
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const total = document.querySelector(".total");
const active = document.querySelector(".active");
const inactive = document.querySelector(".inactive");
const searchBox = document.querySelector(".search-input");
const myChart = document.getElementById("my-chart");

let state = {
  students: [],
  searchTerm: "",
  activeOnly: false,
};

let chart;

function addStudents(student) {
  state.students.push(student);
}

function renderStudents() {
  studentList.innerHTML = "";

  const filteredStudents = getFilteredStudents();
  filteredStudents.forEach((student) => {
    const card = document.createElement("div");
    card.classList.add("student-card");

    const div = document.createElement("div");
    div.classList.add("div");

    const editBtn = document.createElement("button");
    editBtn.textContent = "Edit";
    editBtn.classList.add("edit-btn");
    editBtn.dataset.id = student.id;
    editBtn.style.backgroundColor = "blue";

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.classList.add("delete-btn");
    deleteBtn.dataset.id = student.id;

    const toggleBtn = document.createElement("button");
    toggleBtn.textContent = student.active ? "Deactivate" : "Activate";
    toggleBtn.classList.add("toggle-Btn");
    toggleBtn.dataset.id = student.id;
    toggleBtn.style.backgroundColor = student.active ? "green" : "orange";

    card.innerHTML = `
                <strong><u>Name:</u> </strong> <h4>${student.name}</h4>
                <p><strong><u>Course: </u></strong>${student.course}</p>
                <p><strong><u>Email: </u></strong>${student.email}</p>
               <p class="student-status ${student.active ? "active-status" : "inactive-status"}
               "> <u>Status: </u>                   
                      ${student.active ? "active" : "inactive"}
                        </p>        
            `;

    div.appendChild(editBtn);
    div.appendChild(deleteBtn);
    div.appendChild(toggleBtn);

    card.append(div);
    studentList.appendChild(card);
  });
}

studentList.addEventListener("click", (e) => {
  if (e.target.classList.contains("delete-btn")) {
    const id = Number(e.target.dataset.id);

    deleteStudent(id);

    syncUI();
  }
  if (e.target.classList.contains("edit-btn")) {
    const newName = prompt("Enter new student name");
    const id = Number(e.target.dataset.id);
    const student = state.students.find((student) => student.id === id);

    if (newName && newName.trim()) {
      student.name = newName.trim();

      syncUI();
    }
  }

  if (e.target.classList.contains("toggle-Btn")) {
    const id = Number(e.target.dataset.id);

    toggleButton(id);

    syncUI();
  }
});

function toggleButton(id) {
  const student = state.students.find((student) => student.id === id);
  student.active = !student.active;
}

function deleteStudent(id) {
  const index = state.students.findIndex((student) => student.id === id);

  state.students.splice(index, 1);
}

function renderSummary() {
  let totalStudents = state.students.length;
  let activeStudents = state.students.filter(
    (student) => student.active,
  ).length;
  let inactiveStudents = state.students.filter(
    (student) => !student.active,
  ).length;

  total.textContent = `Total students : ${totalStudents}`;
  active.textContent = `Active students : ${activeStudents}`;
  inactive.textContent = `Inactive students : ${inactiveStudents}`;
}

function renderChart() {
  const activeCount = state.students.filter((student) => student.active).length;

  const inactiveCount = state.students.filter(
    (student) => !student.active,
  ).length;

  if (chart) {
    chart.destroy();
  }

  chart = new Chart(myChart, {
    type: "pie",

    data: {
      labels: ["active", "inactive"],

      datasets: [
        {
          data: [activeCount, inactiveCount],

          backgroundColor: ["#2ecc71", "#e74c3c"],

          borderWidth: 1,
        },
      ],
    },

    options: {
      responsive: true,
      maintainAspectRatio: false,

      plugins: {
        legend: {
          position: "bottom",
          // display: false
        },
      },
    },
  });
}

searchBox.addEventListener("input", () => {
  state.searchTerm = searchBox.value.trim().toLowerCase();

  syncUI();
});

function getFilteredStudents() {
  return state.students.filter((student) =>
    student.name.trim().toLowerCase().includes(state.searchTerm),
  );
}

function saveStudents() {
  localStorage.setItem("students", JSON.stringify(state.students));
}

function loadStudents() {
  try {
    const savedStudents = localStorage.getItem("students");

    state.students = JSON.parse(savedStudents) || [];
  } catch (error) {
    localStorage.removeItem("students");

    state.students = [];

    feedbackMsg.textContent = `
        saved students has been corrupted and reset `;

    setTimeout(() => {
      feedbackMsg.textContent = "";
    }, 5000);

    feedbackMsg.style.color = "orange";
  }
}

function syncUI() {
  saveStudents();
  renderStudents();
  renderSummary();
  renderChart();
}

button.addEventListener("click", (e) => {
  e.preventDefault();

  const studentName = studentInput.value.trim();
  const course = studentCourse.value.trim();
  const email = studentEmail.value.trim();

  if (studentName === "") {
    feedbackMsg.textContent = "please input the student name";
    return;
  }

  if (course === "") {
    feedbackMsg.textContent = "Please enter this option";
    return;
  }

  if (!emailRegex.test(email)) {
    e.preventDefault();
    feedbackMsg.textContent = "Please enter a valid email";
    studentEmail.style.borderColor = "red";
    return;
  } else {
    feedbackMsg.textContent = "";
    studentEmail.style.borderColor = "green";
  }

  const student = {
    id: Date.now(),
    name: studentName,
    course: course,
    email: email,
    active: true,
  };

  addStudents(student);

  syncUI();
});

loadStudents();

syncUI();
