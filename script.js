function toDataURL(url, callback) {
    var img = new Image();
    img.crossOrigin = 'Anonymous';
    img.onload = function() {
        var canvas = document.createElement('CANVAS');
        var ctx = canvas.getContext('2d');
        var dataURL;
        canvas.height = this.naturalHeight;
        canvas.width = this.naturalWidth;
        ctx.drawImage(this, 0, 0);
        dataURL = canvas.toDataURL('image/png');
        callback(dataURL);
    };
    img.src = url;
}

function deleteRow(btn) {
  var row = btn.parentNode.parentNode;
  
  // Find all input and textarea elements in the row
  var inputs = row.querySelectorAll('input, textarea');
  
  // Remove their data from localStorage
  inputs.forEach(input => {
    if (input.id) {
      localStorage.removeItem(input.id);
    }
  });
  
  // Remove the row from the table
  row.parentNode.removeChild(row);
}

function saveTable(tableId, filename) {
  let csv = [];
  let rows = document.querySelectorAll(`#${tableId} tr`);

  for (let i = 0; i < rows.length; i++) {
    let row = [], cols = rows[i].querySelectorAll("td, th");

    for (let j = 0; j < cols.length; j++) {
      // Get the value from textarea or input
      let data = "";
      let textarea = cols[j].querySelector("textarea");
      let input = cols[j].querySelector("input");

      if (textarea) {
        data = textarea.value;
      } else if (input) {
        if (input.type === "checkbox") {
          data = input.checked ? "Sí" : "No";
        } else {
          data = input.value;
        }
      } else {
        data = cols[j].innerText;
      }

      row.push('"' + data.replace(/"/g, '""') + '"');
    }
    csv.push(row.join(","));
  }

  let csvFile = new Blob([csv.join("\n")], {type: "text/csv"});
  let downloadLink = document.createElement("a");
  downloadLink.download = filename;
  downloadLink.href = window.URL.createObjectURL(csvFile);
  downloadLink.style.display = "none";
  document.body.appendChild(downloadLink);
  downloadLink.click();
}

function printTable(tableId) {
  let table = document.getElementById(tableId);
  let newWin = window.open("", "Print-Window");
  newWin.document.open();
  newWin.document.write('<html><head><title>Imprimir Tabla</title><link rel="stylesheet" href="style.css"></head><body>' + table.outerHTML + '</body></html>');
  newWin.document.close();
  setTimeout(function(){newWin.print();newWin.close();},10);
}

document.addEventListener('DOMContentLoaded', () => {
    const copyButtons = document.querySelectorAll('.copy-btn');

    copyButtons.forEach(button => {
        button.addEventListener('click', () => {
            const promptText = button.previousElementSibling.textContent;
            navigator.clipboard.writeText(promptText).then(() => {
                button.textContent = '¡Copiado!';
                setTimeout(() => {
                    button.textContent = 'Copiar Prompt';
                }, 2000);
            });
        });
    });

    // Save textarea content to local storage
    const textareas = document.querySelectorAll('.response-text');
    textareas.forEach(textarea => {
        const textareaId = textarea.id;
        if (localStorage.getItem(textareaId)) {
            textarea.value = localStorage.getItem(textareaId);
        }
        textarea.addEventListener('input', () => {
            localStorage.setItem(textareaId, textarea.value);
        });
    });

    // Function to handle adding new rows to tables
    function addRow(tableId, baseIdPrefix, columnIds) {
        const tableBody = document.querySelector(`#${tableId} tbody`);
        if (tableBody) {
            const newIndex = tableBody.children.length; // Get current number of rows

            let rowHtml = '';
            columnIds.forEach(colId => {
                if (colId.includes('check')) { // Special handling for checkboxes
                    rowHtml += `<td><input type="checkbox" id="${baseIdPrefix}-${newIndex}-${colId}"></td>`;
                } else {
                    rowHtml += `<td><textarea id="${baseIdPrefix}-${newIndex}-${colId}"></textarea></td>`;
                }
            });
            
            rowHtml += '<td><button class="delete-row-btn" onclick="deleteRow(this)">Eliminar</button></td>';

            const newRow = document.createElement('tr');
            newRow.innerHTML = rowHtml;

            // Re-attach local storage listener for new input
            newRow.querySelectorAll('textarea, input[type="checkbox"]').forEach(input => {
                input.value = ''; // Clear textarea content
                if (input.type === 'checkbox') {
                    input.checked = false; // Uncheck checkbox
                }
                input.addEventListener('input', () => {
                    localStorage.setItem(input.id, input.value);
                });
                // Load saved data for the new input if it exists
                if (localStorage.getItem(input.id)) {
                    input.value = localStorage.getItem(input.id);
                }
            });
            tableBody.appendChild(newRow);
        }
    }

    // Add row for Informe table (semana1.html)
    const addInformeRowBtn = document.getElementById('add-informe-row-btn');
    if (addInformeRowBtn) {
        addInformeRowBtn.addEventListener('click', () => {
            const columnIds = ['asignatura', 'nivel', 'modalidad', 'duracion', 'estudiantes', 'contexto', 'tecnologia'];
            addRow('informe-table', 'semana1-informe', columnIds);
        });
    }

    // Add row for Matriz table (semana1.html)
    const addMatrizRowBtn = document.getElementById('add-matriz-row-btn');
    if (addMatrizRowBtn) {
        addMatrizRowBtn.addEventListener('click', () => {
            const columnIds = ['ra', 'evidencia', 'actividad', 'instrumento', 'criterio', 'tiempo'];
            addRow('matriz-table', 'semana1-matriz', columnIds);
        });
    }

    // Add row for Secuencia de Sesion table (semana1.html)
    const addSesionRowBtn = document.getElementById('add-sesion-row-btn');
    if (addSesionRowBtn) {
        addSesionRowBtn.addEventListener('click', () => {
            const columnIds = ['obj', 'inicio', 'desarrollo', 'cierre', 'eval', 'acces', 'ia', 'recursos'];
            addRow('sesion-table', 'semana1-sesion', columnIds);
        });
    }

    // Add row for Rubrica table (semana2.html)
    const addRubricaRowBtn = document.getElementById('add-rubrica-row-btn');
    if (addRubricaRowBtn) {
        addRubricaRowBtn.addEventListener('click', () => {
            const columnIds = ['criterio', 'n4', 'n3', 'n2', 'n1'];
            addRow('rubrica-table', 'semana2-rubrica', columnIds);
        });
    }

    // Add row for Cotejo table (semana2.html)
    const addCotejoRowBtn = document.getElementById('add-cotejo-row-btn');
    if (addCotejoRowBtn) {
        addCotejoRowBtn.addEventListener('click', () => {
            const columnIds = ['item', 'check', 'notas'];
            addRow('cotejo-table', 'semana2-cotejo', columnIds);
        });
    }

    // PDF Export Logic
    const exportPdfBtn = document.getElementById('export-pdf-btn');
    if (exportPdfBtn) {
        exportPdfBtn.addEventListener('click', () => {
            function exportWithJsPDF() {
    console.log("Exporting PDF...");
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    const institucion = document.getElementById('institucion').value;
    const docente = document.getElementById('docente').value;
    const fecha = document.getElementById('fecha').value;

    toDataURL('logo-aa.png', function(dataUrl) {
        console.log("Image loaded successfully!");
        doc.addImage(dataUrl, 'PNG', 10, 10, 50, 20);
        doc.setFontSize(18);
        doc.text('Planificación, Didácticas y Evaluación con apoyo de IA', 70, 20);
        doc.setFontSize(12);
        doc.text(`Institución: ${institucion}`, 70, 30);
        doc.text(`Docente: ${docente}`, 70, 40);
        doc.text(`Fecha: ${fecha}`, 70, 50);

        let yPos = 70;

        // Function to add content to PDF
        const addContent = (title, content) => {
            if (content.trim() === '') return; // Skip empty content

            doc.setFontSize(14);
            doc.text(title, 10, yPos);
            yPos += 10;
            doc.setFontSize(10);

            const lines = doc.splitTextToSize(content, 180);
            doc.text(lines, 10, yPos);
            yPos += (lines.length * 7) + 5;

            if (yPos > 280) {
                doc.addPage();
                yPos = 10;
            }
        };

        // Collect and add data from localStorage
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key.startsWith('semana')) {
                const title = key.replace(/-/g, ' ').toUpperCase();
                const content = localStorage.getItem(key);
                addContent(title, content);
            }
        }

        doc.save('portafolio_final_IA_docentes.pdf');
    });
}
        });
    }
});