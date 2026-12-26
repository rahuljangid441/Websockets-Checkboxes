 const socket = io();
 let isRateLimited = false;
 console.log('FE',socket)


 


 socket.on('checkbox-updated:server',(data)=>{
    console.log('DATA FROM BE IS ',data);
    const checkBox = document.getElementById(data.id);
    console.log('d',checkBox);
    checkBox.checked=data.checked
 })

const checkBoxes = Array.from({length:10000},(_, index)=>(
    {
        id:index+1,
        checked:false
    }
))




console.log(checkBoxes);
console.log(checkBoxes.length);
console.log(checkBoxes[0]);
console.log(checkBoxes[999]);


const checkBoxContainer = document.getElementById('checkbox-container');

checkBoxes.forEach((checkbox)=>{
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.id = checkbox.id;
    input.checked = checkbox.checked


    checkBoxContainer.append(input);
})



socket.on('checkbox-board:server',(data)=>{

//     data.forEach((item) => {
//     const id = item[0];
//     const checked = item[1];

//     console.log(id, checked);
// });
  data.forEach(([id,checked]) => {
    const checkBox = document.getElementById(id);
    if(checkBox){
        checkBox.checked = checked
    }
  })
 })



checkBoxContainer.addEventListener('click',(event)=>{

    const checkBox = event.target;
    if(!checkBox.matches('input[type="checkbox"]')) return;
    if(isRateLimited){
        event.preventDefault();
        ToastMessage('Please wait before performing another action.');
        return;
    }
    console.log({
        id:Number(checkBox.id),
        checked: checkBox.checked
    });


    
    
    socket.emit('checkbox-clicked:client',{
        id:Number(checkBox.id),
        checked:checkBox.checked
    });

    isRateLimited=true;
    setTimeout(()=>{
        isRateLimited = false
    },6000)
    
})

/**
 * error: Rate Limiting
 */

// socket.on('server-error:backend',(data)=>{
//     const message = typeof data?.error === 'string'
//         ? data.error
//         : 'Something went wrong. Please try again.';
//         // ToastMessage(message);

    

    
// })

function ToastMessage(message){
const toast = document.createElement('section');
    toast.className = 'toast';
    toast.setAttribute('role', 'alert');

    const icon = document.createElement('span');
    icon.className = 'toast-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = '!';

    const copy = document.createElement('div');
    copy.className = 'toast-copy';

    const title = document.createElement('p');
    title.className = 'toast-title';
    title.textContent = 'Action couldn’t be completed';

    const detail = document.createElement('p');
    detail.className = 'toast-message';
    detail.textContent = message;
    copy.append(title, detail);

    const close = document.createElement('button');
    close.className = 'toast-close';
    close.type = 'button';
    close.setAttribute('aria-label', 'Dismiss notification');
    close.textContent = '×';

    const region = document.getElementById('toast-region');
    toast.append(icon, copy, close);
    region.append(toast);

    const dismiss = () => toast.remove();
    close.addEventListener('click', dismiss);
    window.setTimeout(dismiss, 5000);
}