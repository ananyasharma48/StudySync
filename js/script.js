// Store all assignments in an array of objects.
let assignments = [];

// Connect JavaScript to HTML elements.
const assignmentForm = document.getElementById("assignmentForm");
const subjectInput = document.getElementById("subject");
const nameInput = document.getElementById("assignmentName");
const timeInput = document.getElementById("studyTime");
const difficultyInput = document.getElementById("difficulty");
const daysInput = document.getElementById("daysLeft");

const assignmentList = document.getElementById("assignmentList");
const message = document.getElementById("message");
const emptyMessage = document.getElementById("emptyMessage");

const totalDisplay = document.getElementById("totalAssignments");
const completedDisplay = document.getElementById("completedAssignments");
const timeDisplay = document.getElementById("remainingTime");
const completionDisplay = document.getElementById("completionRate");
const recommendationDisplay = document.getElementById("recommendation");


// Display feedback to the user.
function showMessage(text, type) {
  message.textContent = text;
  message.className = type;
}


// Validate assignment properties.
function validateAssignment(item) {

  if (typeof item.subject !== "string" ||
      item.subject.trim() === "" ||
      item.subject.length > 50) {
    return "Enter a subject with 1 to 50 characters.";
  }

  if (typeof item.name !== "string" ||
      item.name.trim() === "" ||
      item.name.length > 80) {
    return "Enter an assignment name with 1 to 80 characters.";
  }

  if (!Number.isInteger(item.studyTime) ||
      item.studyTime < 1 ||
      item.studyTime > 600) {
    return "Study time must be a whole number from 1 to 600.";
  }

  if (item.difficulty !== "Easy" &&
      item.difficulty !== "Medium" &&
      item.difficulty !== "Hard") {
    return "Please select a difficulty level.";
  }

  if (!Number.isInteger(item.daysLeft) ||
      item.daysLeft < 0 ||
      item.daysLeft > 365) {
    return "Days remaining must be a whole number from 0 to 365.";
  }

  if (typeof item.completed !== "boolean") {
    return "Invalid completion status.";
  }

  return "";
}


// Calculate the priority score of an assignment.
function calculatePriority(item) {

  let score = 0;

  // Assign points based on difficulty.
  switch (item.difficulty) {

    case "Easy":
      score = 1;
      break;

    case "Medium":
      score = 2;
      break;

    case "Hard":
      score = 3;
      break;

    default:
      score = 0;
  }

  // Add points based on deadline urgency.
  if (item.daysLeft <= 1) {
    score += 4;
  } else if (item.daysLeft <= 3) {
    score += 2;
  } else {
    score += 1;
  }

  return score;
}


// Convert a numerical score into a priority level.
function getPriorityLevel(score) {

  if (score >= 5) {
    return "High";
  } else if (score >= 3) {
    return "Medium";
  } else {
    return "Low";
  }
}


// Add a new assignment.
function addAssignment(event) {

  // Prevent the form from refreshing the page.
  event.preventDefault();

  const subject = subjectInput.value.trim();
  const name = nameInput.value.trim();
  const studyTime = Number(timeInput.value);
  const difficulty = difficultyInput.value;
  const daysLeft = Number(daysInput.value);

  // Check for missing numeric inputs.
  if (timeInput.value === "" || daysInput.value === "") {
    showMessage("Enter study time and days remaining.", "error");
    return;
  }

  // Create the assignment object.
  const newAssignment = {
    subject: subject,
    name: name,
    studyTime: studyTime,
    difficulty: difficulty,
    daysLeft: daysLeft,
    completed: false
  };

  // Validate before changing application state.
  const error = validateAssignment(newAssignment);

  if (error !== "") {
    showMessage(error, "error");
    return;
  }

  // Prevent duplicate assignments in the same subject.
  for (let i = 0; i < assignments.length; i++) {

    if (assignments[i].name.toLowerCase() === name.toLowerCase() &&
        assignments[i].subject.toLowerCase() === subject.toLowerCase()) {

      showMessage("This assignment already exists.", "error");
      return;
    }
  }

  // Update application state.
  assignments.push(newAssignment);

  // Save and render the updated state.
  saveState();
  updateUI();

  assignmentForm.reset();

  showMessage("Assignment added successfully!", "success");
}


// Toggle an assignment's completion status.
function toggleComplete(index) {

  assignments[index].completed = !assignments[index].completed;

  saveState();
  updateUI();

  showMessage("Assignment status updated.", "success");
}


// Remove an assignment from the array.
function deleteAssignment(index) {

  assignments.splice(index, 1);

  saveState();
  updateUI();

  showMessage("Assignment deleted.", "success");
}


// Calculate dashboard information.
function calculateSummary() {

  let completed = 0;
  let remainingTime = 0;
  let highestScore = -1;
  let recommended = null;

  for (let i = 0; i < assignments.length; i++) {

    const item = assignments[i];

    if (item.completed) {
      completed++;
    } else {

      remainingTime += item.studyTime;

      const score = calculatePriority(item);

      // Recommend the highest priority assignment.
      // If scores match, choose the earlier deadline.
      if (score > highestScore ||
          (score === highestScore &&
           item.daysLeft < recommended.daysLeft)) {

        highestScore = score;
        recommended = item;
      }
    }
  }

  // Ternary operator prevents division by zero.
  const percentage = assignments.length > 0
    ? Math.round((completed / assignments.length) * 100)
    : 0;

  return {
    completed: completed,
    remainingTime: remainingTime,
    percentage: percentage,
    recommended: recommended
  };
}


// Display all assignments using a loop.
function renderAssignments() {

  assignmentList.textContent = "";

  emptyMessage.hidden = assignments.length > 0;

  for (let i = 0; i < assignments.length; i++) {

    const item = assignments[i];

    const score = calculatePriority(item);
    const priority = getPriorityLevel(score);

    // Create a list item.
    const listItem = document.createElement("li");

    listItem.className = "assignment";

    if (item.completed) {
      listItem.classList.add("completed");
    } else {
      listItem.classList.add(priority.toLowerCase());
    }

    // Display assignment name and subject.
    const heading = document.createElement("h3");

    heading.textContent = item.subject + " - " + item.name;

    // Display assignment details.
    const details = document.createElement("p");

    details.textContent =
      "Study Time: " + item.studyTime + " minutes | " +
      "Difficulty: " + item.difficulty + " | " +
      "Days Remaining: " + item.daysLeft;

    // Display priority and completion status.
    const status = document.createElement("p");

    status.textContent = item.completed
      ? "Status: Completed"
      : "Priority: " + priority;

    // Create the completion button.
    const completeButton = document.createElement("button");

    completeButton.textContent = item.completed
      ? "Mark Incomplete"
      : "Mark Complete";

    completeButton.className = "complete-button";

    completeButton.addEventListener("click", function () {
      toggleComplete(i);
    });

    // Create the delete button.
    const deleteButton = document.createElement("button");

    deleteButton.textContent = "Delete";
    deleteButton.className = "delete-button";

    deleteButton.addEventListener("click", function () {
      deleteAssignment(i);
    });

    // Add all elements to the list item.
    listItem.appendChild(heading);
    listItem.appendChild(details);
    listItem.appendChild(status);
    listItem.appendChild(completeButton);
    listItem.appendChild(deleteButton);

    assignmentList.appendChild(listItem);
  }
}


// Update the entire interface from application state.
function updateUI() {

  renderAssignments();

  const summary = calculateSummary();

  totalDisplay.textContent = assignments.length;
  completedDisplay.textContent = summary.completed;
  timeDisplay.textContent = summary.remainingTime + " minutes";
  completionDisplay.textContent = summary.percentage + "%";

  if (assignments.length === 0) {

    recommendationDisplay.textContent =
      "Add an assignment to get started.";

  } else if (summary.recommended === null) {

    recommendationDisplay.textContent =
      "Great job! You have completed all your assignments.";

  } else {

    const next = summary.recommended;

    recommendationDisplay.textContent =
      "Start with " + next.name + " for " +
      next.subject + ". Set aside " +
      next.studyTime + " minutes.";
  }
}


// Save assignments to localStorage.
function saveState() {

  localStorage.setItem(
    "studySyncAssignments",
    JSON.stringify(assignments)
  );
}


// Restore previously saved assignments.
function restoreState() {

  const savedData = localStorage.getItem("studySyncAssignments");

  if (savedData !== null) {

    try {

      const restored = JSON.parse(savedData);

      if (!Array.isArray(restored)) {
        showMessage("Saved data is invalid.", "error");
        return;
      }

      // Validate every saved object before assignment.
      for (let i = 0; i < restored.length; i++) {

        if (restored[i] === null ||
            typeof restored[i] !== "object" ||
            validateAssignment(restored[i]) !== "") {

          showMessage("Saved assignment data is invalid.", "error");
          return;
        }
      }

      assignments = restored;

    } catch (error) {

      showMessage("Unable to restore saved assignments.", "error");
    }
  }
}


// Respond to form submission.
assignmentForm.addEventListener("submit", addAssignment);


// Initialize the application.
restoreState();
updateUI();