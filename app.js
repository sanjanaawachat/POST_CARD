
// 1. Click Edit
//       ↓
// 2. GET request
//       ↓
// 3. Fill form with data
//       ↓
// 4. Hide Add button
// 5. Show Update button
//       ↓
// 6. User edits form
//       ↓
// 7. Click Update
//       ↓
// 8. PATCH request
//       ↓
// 9. Update DOM card
//       ↓
// 10. Reset form

let spinner = document.getElementById('spinner');
let postForm = document.getElementById('postForm');
let titleControl = document.getElementById('title');
let contentControl = document.getElementById('body');
let userIdControl = document.getElementById('userId');
let postContainer = document.getElementById('postContainer');

let addpostbtn = document.getElementById('addpostbtn');
let updatepostbtn = document.getElementById('updatepostbtn');

let BASE_URL = `https://groupa-70231-default-rtdb.firebaseio.com`
let POST_URL = `${BASE_URL}/posts.json`;

let postarr = [];
let EditId;
function showToast(message, iconType) {

    const Toast = Swal.mixin({
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true
    });

    Toast.fire({
        icon: iconType,
        title: message
    });
}
function showSpinner() {
    spinner.classList.remove('d-none');
}

function hideSpinner() {
    spinner.classList.add('d-none');
}
function createCards(obj) {

    let result = '';

    let arr = Object.keys(obj).map(key => {
        return {
            id: key,
            ...obj[key]
        }
    });

    for (let i = arr.length - 1; i >= 0; i--) {

        result += `
        <div class="col-md-4 mb-4" id="${arr[i].id}">
            <div class="card h-100">

                <div class="card-header">
                    <h4 class="text-center">${arr[i].title}</h4>
                </div>

                <div class="card-body mb-4">
                    <p class="mb-0">${arr[i].body}</p>
                    <p class="mb-0">${arr[i].userId}</p>
                </div>

                <div class="card-footer d-flex justify-content-between">
                    <button onclick="onEdit(this)" class="btn btn-sm btn-outline-primary">EDIT</button>
                    <button onclick="onRemove(this)" class="btn btn-sm btn-outline-danger">REMOVE</button>
                </div>

            </div>
        </div>
        `;
    }

    postContainer.innerHTML = result;
}
// createCards(postarr);
function fetchdta() {
    showSpinner();
    let xhr = new XMLHttpRequest();
    xhr.open('GET', POST_URL, true);
    xhr.send();
    xhr.onload = function () {
        hideSpinner();
        if (xhr.status >= 200 && xhr.status <= 299) {
            let data = JSON.parse(xhr.response);
            createCards(data);
        }
    }
}

function onpostsubmitbtn(eve) {
    eve.preventDefault();
    showSpinner();
    let postobj = {
        title: titleControl.value,
        body: contentControl.value,
        userId: userIdControl.value
    }

    console.log(postobj);
    let xhr = new XMLHttpRequest();
    xhr.open('POST', POST_URL, true);
    xhr.send(JSON.stringify(postobj));
    xhr.onload = function () {
        hideSpinner();
        if (xhr.status >= 200 && xhr.status <= 299) {
            let res = JSON.parse(xhr.response);
            console.log(res);
            showToast('Post Added Successfully', 'success');
            //createele
            let col = document.createElement('div');
            col.className = 'col-md-4 mb-4';
            col.id = res.id;
            col.innerHTML = `
                <div class="card h-100">
                    <div class="card-header">
                        <h4 class="text-center">${postobj.title}</h4>
                    </div>
                    <div class="card-body mb-4">
                        <p class="mb-0">${postobj.body}</p>
                         <p class="mb-0">${postobj.userId}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button onclick="onEdit(this)" class="btn btn-sm btn-outline-primary">EDIT</button>
                        <button onclick="onRemove(this)"  class="btn btn-sm btn-outline-danger">REMOVE</button>

                    </div>
                </div>
            `
            postContainer.prepend(col);

            postForm.reset();

        } else {
            showToast('Something went wrong!!!', 'error');

        }


    }

}
function onEdit(ele) {

    let editId = ele.closest('.col-md-4').id;
    console.log(editId);

    localStorage.setItem('EditId', editId);

    let EDIT_url = `${BASE_URL}/posts/${editId}.json`;

    let xhr = new XMLHttpRequest();

    xhr.open('GET', EDIT_url, true);

    xhr.send();

    xhr.onload = function () {
        hideSpinner();
        if (xhr.status >= 200 && xhr.status < 300) {

            let data = JSON.parse(xhr.response);

            titleControl.value = data.title;
            contentControl.value = data.body;
            userIdControl.value = data.userId;

            addpostbtn.classList.add('d-none');
            updatepostbtn.classList.remove('d-none');

            showToast('Post EDited Successfully', 'success');
        } else {
            showToast('Error fetching data!!!', 'warning');
        }
    }
}
function onupdatebtn() {

    showSpinner();

    let updatedId = localStorage.getItem('EditId');

    let updatedobj = {
        title: titleControl.value,
        body: contentControl.value,
        userId: userIdControl.value,
        id: updatedId
    };
    console.log(updatedobj);

    let update_url = `${BASE_URL}/posts/${updatedId}.json`;

    let xhr = new XMLHttpRequest();

    xhr.open('PATCH', update_url, true);

    xhr.setRequestHeader('Content-Type', 'application/json');

    xhr.send(JSON.stringify(updatedobj));

    xhr.onload = function () {

        hideSpinner();

        if (xhr.status >= 200 && xhr.status < 300) {

            let col = document.getElementById(updatedId);

            col.querySelector('.card-header h4').innerText = updatedobj.title;
            col.querySelectorAll('.card-body p')[0].innerText = updatedobj.body;
            col.querySelectorAll('.card-body p')[1].innerText = updatedobj.userId;

            localStorage.removeItem('EditId');

            addpostbtn.classList.remove('d-none');
            updatepostbtn.classList.add('d-none');

            postForm.reset();

            showToast('Post Updated Successfully', 'success');

        } else {
            showToast('Update Failed', 'warning');
        }
    }
}
function onRemove(ele) {
    Swal.fire({
        title: "Are you sure?",
        text: "You won't be able to revert this!",
        icon: "warning",

        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!"
    }).then((result) => {
        if (result.isConfirmed) {
            let RemoveId = ele.closest('.col-md-4').id;
            console.log(RemoveId);
            let delete_url = `${BASE_URL}/posts/${RemoveId}.json`;
            let xhr = new XMLHttpRequest();

            xhr.open('DELETE', delete_url, true);
            // xhr.setRequestHeader('Content-Type', 'application/json');

            xhr.send();

            xhr.onload = function () {

                if (xhr.status >= 200 && xhr.status < 300) {

                    let data = JSON.parse(xhr.response);
                    console.log(data);




                    ele.closest('.col-md-4').remove();
                }
            }
            showToast('post Deleted Successfully!!!!', 'success');
        }
    });

}

postForm.addEventListener('submit', onpostsubmitbtn);
updatepostbtn.addEventListener('click', onupdatebtn);
fetchdta();


// function makeRequest(method, url, data, callback) {

//     let xhr = new XMLHttpRequest();

//     xhr.open(method, url, true);

//     xhr.setRequestHeader('Content-Type', 'application/json');

//     xhr.send(data ? JSON.stringify(data) : null);

//     xhr.onload = function () {

//         if (xhr.status >= 200 && xhr.status < 300) {
//             callback(JSON.parse(xhr.response));
//         }
//     }
// }