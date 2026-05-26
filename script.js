let expenses = JSON.parse(localStorage.getItem('expenseTrackerData')) || [];
let catChoices = ['','Food','Clothing','Entertainment','Transport'];
const formulaire = document.getElementById('adding-item');
const expenseTable = document.getElementById('expenses-table');
const dropDownChoice = document.getElementById('category');
const dropDownFilterCat = document.getElementById('filter-category');
const dropDownFilterPayment = document.getElementById('filter-paytype');
const startdateFilter = document.getElementById('startdate-filter');
const enddateFilter = document.getElementById('enddate-filter');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');


/*=======================================================================
 
            FUNCTION initForm


 ========================================================================*/

function initForm(){
    for (let cat of catChoices){
        let htmlToAdd = `<option value=${cat==""?"empty":cat}>${cat}</option>`;
        dropDownChoice.innerHTML += htmlToAdd;
        dropDownFilterCat.innerHTML += htmlToAdd;
    }

    dropDownFilterCat.addEventListener('change', ()=>{
        constructExpenseTable();
    })

    dropDownFilterPayment.addEventListener('change', ()=>{
        constructExpenseTable();
    })

    startdateFilter.addEventListener('change', ()=>{
        constructExpenseTable();
    })

    enddateFilter.addEventListener('change', ()=>{
        constructExpenseTable();
    })

    /*-----------------------------------------------------------------
 
            submit button with data validation of sort
    -----------------------------------------------------------------*/
    formulaire.addEventListener('submit', function(e) {
        e.preventDefault();

        
        let newItem = {};
        let errMsg = '';
        let errMsg2 = '';
        const formData = new FormData(formulaire);

        formData.forEach((key,value)=>{

            if (key=='' || key=='empty'){
                errMsg += value + ", ";
            }

            if(value=='payment-type'){
                console.log(key);
                newItem[value] = document.querySelector(`input[name="${value}"]:checked`).id;
            }else if(value=='amount'){
                newItem[value] = parseFloat(key).toFixed(2);
            }else{
                newItem[value] = key;
            }
        });

        try{
            document.querySelector(`input[name="payment-type"]:checked`).id;
        }catch(e){
            errMsg += 'payment-type, ';
            //console.log('Error catched!');
        }

        if (errMsg!=''){
            alert("Please make sure to provide information for '" + errMsg.slice(0,errMsg.length-2) + "'." + errMsg2);
            return;
        }
        expenses.push(newItem);
        localStorage.setItem('expenseTrackerData', JSON.stringify(expenses));
        constructExpenseTable();
        formulaire.reset();
    })
    drawChart();
}

function drawChart(){
    canvas.height = 300;
    canvas.width = 550
    ctx.clearRect(0,0,canvas.width,canvas.height);


    for (let i=100; i<1200;i+=100){
        ctx.beginPath();
        ctx.lineWidth = 1;
        ctx.font = '12px Arial';
        let metrics = ctx.measureText(i);
        ctx.strokeText(i,13,(260)-(i*0.2));
    }
    

    
    let colors = ['yellow', 'blue', 'orange', 'green', 'red'];
    for(let [index, cat] of catChoices.entries()){
        if (cat!=''){
            
            let total = 0.0;
            expenses.forEach((obj)=>{
                if (obj['category'] == cat) {total += parseFloat(obj['amount'])};
            })
            
            ctx.beginPath();
            ctx.strokeStyle = 'black';
            ctx.lineWidth = 1;
            ctx.font = '14px Arial';
            const metrics = ctx.measureText(cat);
            ctx.strokeText(cat,(index*110)-metrics.width/2,280);
            
            ctx.beginPath();
            ctx.moveTo((index*110),260);
            ctx.lineTo((index*110),260-(total*0.2));
            ctx.strokeStyle = colors[index];
            ctx.lineWidth = 20;
            ctx.stroke();
            
        }   
    }

    ctx.lineWidth = 2;
    ctx.strokeStyle = 'black'
    ctx.beginPath();
    ctx.moveTo(40,16);
    ctx.lineTo(40,260);

    for(let i=0;i<12;i++){
        ctx.setLineDash([]);
        if (i==0){
            ctx.setLineDash([]);
            ctx.lineTo(520,260-(i*20));
            ctx.stroke();
        }
        ctx.beginPath();
        ctx.lineWidth = 1;
        ctx.strokeStyle = 'grey'
        ctx.moveTo(40,260-(i*20));
        ctx.lineTo(520,260-(i*20));
        ctx.stroke();
    }
     
    
}

/*=======================================================================
 
            FUNCTION constructExpenseTable


 ========================================================================*/
//construit la table avec les données du local storage.
function constructExpenseTable(){
    let total = 0.0;

    expenseTable.innerHTML =`<tr id="table-headers">
                                <th>Expense Date</th>
                                <th>Category</th>
                                <th>Payment Type</th>
                                <th>Amount</th>
                            </tr>`

    expenses.forEach((obj)=>{
        let tbRow;
        obj['toShow'] = true;

        if (dropDownFilterCat.value != 'empty' && obj['category'] != dropDownFilterCat.value){obj['toShow'] = false};
        if (dropDownFilterPayment.value != 'empty' && obj['payment-type'] != dropDownFilterPayment.value.toLowerCase()){obj['toShow'] = false};
        if (startdateFilter.value != '' && Date.parse(obj['expense-date']) < Date.parse(startdateFilter.value)){obj['toShow'] = false};
        if (enddateFilter.value != '' && Date.parse(obj['expense-date']) > Date.parse(enddateFilter.value)){obj['toShow'] = false};

        if (obj['toShow']){
            tbRow = `<tr>
                    <td>${obj['expense-date']}</td><td>${obj['category']}</td><td>${obj['payment-type']}</td><td>${obj['amount']} $</td>
                    </tr>`;
            total += parseFloat(obj['amount']);
            expenseTable.innerHTML += tbRow;
        }
        //console.log(obj);
    });

    expenseTable.innerHTML +=`<tr>
                    <td></td><td></td><td class="greyed"><strong>Total  </strong></td><td class="greyed">${total.toFixed(2)} $</td>
                    </tr>`
}



/*=======================================================================
 
        a collection of the buttons from the nav element
 ========================================================================*/
const navButtons = document.getElementById('navbar').getElementsByTagName('button');


/*=======================================================================
 
           Const divClicked qui contient la callback function à passer
           dans 'addEventListener'

 ========================================================================*/
const divClicked = e =>{
    for(let b of navButtons){
        document.getElementById(b.id.split('-')[0]).style.display = "none";
    }
    let clickedId = e.target.id.split('-')[0];
    document.getElementById(clickedId).style.display = "block";
    if (clickedId == 'list') { constructExpenseTable()};
    if (clickedId == 'report') { drawChart()};
}

for (let b of navButtons){
    b.addEventListener("click", divClicked);
}

function updateExpenseData(){
    expenses = JSON.parse(localStorage.getItem('expenseTrackerData')) || [];
}