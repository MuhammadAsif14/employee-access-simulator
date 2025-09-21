document.getElementById("simulateBtn").addEventListener("click", async () => {
  const response = await fetch("http://localhost:5000/simulate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(await (await fetch("../data/employees.json")).json())
  });

  const results = await response.json();
  const tbody = document.querySelector("#resultsTable tbody");
  tbody.innerHTML = "";

  results.forEach(emp => {
    const row = `<tr>
      <td>${emp.id}</td>
      <td>${emp.room}</td>
      <td>${emp.request_time}</td>
      <td>${emp.status}</td>
      <td>${emp.reason}</td>
    </tr>`;
    tbody.innerHTML += row;
  });
});
