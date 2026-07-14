
const imageInput = document.getElementById("imageInput");
const preview = document.getElementById("preview");
const scanBtn = document.getElementById("scanBtn");
const loading = document.getElementById("loading");

let selectedImage = null;

// Image Preview
imageInput.addEventListener("change", function () {

    const file = this.files[0];

    if (!file) return;

    selectedImage = file;

    const reader = new FileReader();

    reader.onload = function (e) {
        preview.src = e.target.result;
        preview.style.display = "block";
    };

    reader.readAsDataURL(file);

});

// OCR Scan
scanBtn.addEventListener("click", async function () {

    if (!selectedImage) {
        alert("Please upload an image first.");
        return;
    }

    loading.innerHTML = "🔍 Scanning document...";

    const result = await Tesseract.recognize(
        selectedImage,
        "eng",
        {
            logger: m => {
                if (m.status === "recognizing text") {
                    loading.innerHTML =
                        "Scanning: " +
                        Math.round(m.progress * 100) +
                        "%";
                }
            }
        }
    );

    loading.innerHTML = "✅ Scan Complete";

    console.log(result.data.text);

    // Agle part mein OCR text ko Excel table mein convert karenge.
});
const tableBody = document.querySelector("#excelTable tbody");

// OCR ke baad text ko table mein dikhana
function fillTable(text) {

    tableBody.innerHTML = "";

    // Har line ko alag row banaye
    const lines = text.split("\n").filter(line => line.trim() !== "");

    lines.forEach(line => {

        const tr = document.createElement("tr");

        // Line ko words mein tod do
        const words = line.trim().split(/\s+/);

        words.forEach(word => {

            const td = document.createElement("td");
            td.contentEditable = "true";
            td.innerText = word;

            tr.appendChild(td);

        });

        tableBody.appendChild(tr);

    });

}// Buttons
const downloadBtn = document.getElementById("downloadBtn");
const addRowBtn = document.getElementById("addRow");
const deleteRowBtn = document.getElementById("deleteRow");
const table = document.getElementById("excelTable");

// Add New Row
addRowBtn.addEventListener("click", () => {

    const cols = table.rows[0].cells.length;
    const row = table.insertRow(-1);

    for (let i = 0; i < cols; i++) {
        const cell = row.insertCell(i);
        cell.contentEditable = "true";
        cell.innerHTML = "";
    }

});

// Delete Last Row
deleteRowBtn.addEventListener("click", () => {

    if (table.rows.length > 2) {
        table.deleteRow(table.rows.length - 1);
    } else {
        alert("At least one data row must remain.");
    }

});

// Download Excel File
downloadBtn.addEventListener("click", () => {

    const workbook = XLSX.utils.table_to_book(table, {
        sheet: "Document Data"
    });

    XLSX.writeFile(workbook, "Document_Data.xlsx");

});const searchBox = document.getElementById("searchBox");
const addColumn = document.getElementById("addColumn");
const deleteColumn = document.getElementById("deleteColumn");
const saveData = document.getElementById("saveData");
const loadData = document.getElementById("loadData");

// Search
searchBox.addEventListener("keyup", function () {

    const value = this.value.toLowerCase();

    document.querySelectorAll("#excelTable tbody tr").forEach(row => {

        row.style.display =
            row.innerText.toLowerCase().includes(value)
                ? ""
                : "none";

    });

});

// Add Column
addColumn.onclick = function () {

    document.querySelectorAll("#excelTable tr").forEach((row, index) => {

        const cell = index === 0
            ? document.createElement("th")
            : document.createElement("td");

        cell.contentEditable = "true";
        cell.innerHTML = index === 0 ? "New Column" : "";

        row.appendChild(cell);

    });

};

// Delete Last Column
deleteColumn.onclick = function () {

    document.querySelectorAll("#excelTable tr").forEach(row => {

        if (row.cells.length > 1) {
            row.deleteCell(row.cells.length - 1);
        }

    });

};

// Save Table
saveData.onclick = function () {

    localStorage.setItem(
        "excelTable",
        document.getElementById("excelTable").innerHTML
    );

    alert("Saved Successfully");

};

// Load Table
loadData.onclick = function () {

    const data = localStorage.getItem("excelTable");

    if (data) {
        document.getElementById("excelTable").innerHTML = data;
    }

};const cameraInput = document.getElementById("cameraInput");
const multiImages = document.getElementById("multiImages");
const exportPDF = document.getElementById("exportPDF");

// Camera Photo Preview
cameraInput.addEventListener("change", function () {

    const file = this.files[0];

    if (!file) return;

    selectedImage = file;

    const reader = new FileReader();

    reader.onload = function (e) {

        preview.src = e.target.result;
        preview.style.display = "block";

    };

    reader.readAsDataURL(file);

});

// Multiple Images
multiImages.addEventListener("change", function () {

    alert(this.files.length + " images selected.");

});

// Export PDF
exportPDF.addEventListener("click", function () {

    const { jsPDF } = window.jspdf;

    const pdf = new jsPDF();

    pdf.text("AI Document To Excel", 20, 20);

    let y = 35;

    document.querySelectorAll("#excelTable tbody tr").forEach(row => {

        let text = "";

        row.querySelectorAll("td").forEach(cell => {

            text += cell.innerText + "   ";

        });

        pdf.text(text, 20, y);

        y += 10;

        if (y > 280) {
            pdf.addPage();
            y = 20;
        }

    });

    pdf.save("Document.pdf");

});
const dropZone = document.getElementById("dropZone");
const exportCSV = document.getElementById("exportCSV");
const themeBtn = document.getElementById("themeBtn");

// Drag & Drop
dropZone.addEventListener("dragover", (e)=>{
    e.preventDefault();
    dropZone.classList.add("dragover");
});

dropZone.addEventListener("dragleave", ()=>{
    dropZone.classList.remove("dragover");
});

dropZone.addEventListener("drop", (e)=>{
    e.preventDefault();
    dropZone.classList.remove("dragover");

    const file = e.dataTransfer.files[0];

    if(file){
        selectedImage = file;

        const reader = new FileReader();

        reader.onload = function(ev){
            preview.src = ev.target.result;
            preview.style.display = "block";
        };

        reader.readAsDataURL(file);
    }
});

// CSV Export
exportCSV.onclick = function(){

    let csv = "";

    document.querySelectorAll("#excelTable tr").forEach(row=>{

        let data=[];

        row.querySelectorAll("th,td").forEach(cell=>{
            data.push('"' + cell.innerText.replace(/"/g,'""') + '"');
        });

        csv += data.join(",") + "\n";
    });

    const blob = new Blob([csv],{type:"text/csv"});

    const a = document.createElement("a");

    a.href = URL.createObjectURL(blob);

    a.download = "Document.csv";

    a.click();

};

// Dark / Light Mode
themeBtn.onclick = function(){

    document.body.classList.toggle("light");

};function fillTable(text){

    tableBody.innerHTML = "";

    const lines = text
        .split("\n")
        .filter(line => line.trim() !== "");

    lines.forEach(line => {

        const tr = document.createElement("tr");

        // Multiple spaces ya TAB ko column separator samjho
        const cols = line.trim().split(/\t|\s{2,}/);

        cols.forEach(col => {

            const td = document.createElement("td");

            td.contentEditable = "true";
            td.innerText = col.trim();

            tr.appendChild(td);

        });

        tableBody.appendChild(tr);

    });

}const progressBar = document.getElementById("progressBar");
const tableInfo = document.getElementById("tableInfo");
const undoBtn = document.getElementById("undoBtn");
const redoBtn = document.getElementById("redoBtn");
const printBtn = document.getElementById("printBtn");

let history = [];
let redoHistory = [];

// Progress
function setProgress(value){
    progressBar.style.width = value + "%";
}

// Save History
function saveHistory(){
    history.push(document.getElementById("excelTable").innerHTML);

    if(history.length > 30){
        history.shift();
    }
}

// Update Info
function updateInfo(){

    const rows =
    document.querySelectorAll("#excelTable tbody tr").length;

    const cols =
    document.querySelector("#excelTable tr").cells.length;

    tableInfo.innerHTML =
    "Rows : " + rows +
    " | Columns : " + cols;

}

// Undo
undoBtn.onclick = function(){

    if(history.length > 1){

        redoHistory.push(history.pop());

        document.getElementById("excelTable").innerHTML =
        history[history.length-1];

        updateInfo();

    }

};

// Redo
redoBtn.onclick = function(){

    if(redoHistory.length){

        const data = redoHistory.pop();

        history.push(data);

        document.getElementById("excelTable").innerHTML = data;

        updateInfo();

    }

};

// Print
printBtn.onclick = function(){

    window.print();

};

// Auto Save History
document.addEventListener("input",function(e){

    if(e.target.closest("#excelTable")){

        saveHistory();

        updateInfo();

    }

});

// Start
saveHistory();

updateInfo();

setProgress(100);
