const cl = console.log;

const blogForm = document.getElementById('blogForm');
const titleControl = document.getElementById('title');
const bodyControl = document.getElementById('body');
const userIdControl = document.getElementById('userId');
const addBtn = document.getElementById('addBtn');
const updateBtn = document.getElementById('updateBtn');
const blogContainer = document.getElementById('blogContainer');
const loaderEle = document.getElementById('loader');

let BASE_URL = "https://blog-80452-default-rtdb.firebaseio.com";

let POST_URL = `${BASE_URL}/blog.json`;

function snackBar(title, icon, timer) {
    swal.fire({
        title,
        icon,
        timer: 2000
    })
}

function loader(flag) {
    if (flag) {
        loaderEle.classList.remove('d-none');
    } else {
        loaderEle.classList.add('d-none');
    }
}

function objToArr(obj) {
    let arr = [];
    for (const key in obj) {
        obj[key].id = key;
        arr.push(obj[key]);
    }
    return arr;
}

async function makeApiCall(apiurl, methodName, msgBody) {
    try {

        msgBody = msgBody ? JSON.stringify(msgBody) : null;
        let res = await fetch(apiurl, {
            method: methodName,
            body: msgBody,
            headers: {
                Auth: 'Token From LS',
                'content-type': 'application/json'
            }
        });

        let data = await res.json();

        if (!res.ok) {
            let err = data.error || res.statusText || "something went wrong";
            throw new Error(err);
        }
        return data;

    }
    finally {
        loader(false);
    }
}

const createBlog = arr => {
    let result = arr.map(blog => {
        return `
        <div class="card mt-3" id="${blog.id}">
            <div class="card-header">
                <h3>${blog.title}</h3>
            </div>
            <div class="card-body">
                <p>${blog.body}</p>
            </div>
            <div class="card-footer d-flex justify-content-between">
                <button class="btn btn-sm btn-success" onClick="onEdit(this)">Edit</button>
                <button class="btn btn-sm btn-danger" onClick="onRemove(this)">Delete</button>
            </div>
        </div>`;
    }).join('');
    blogContainer.innerHTML = result;
};

async function fetchBlog(eve) {
    try {
        loader(true);
        let data = await makeApiCall(POST_URL, "GET", null)
        let blogArr = objToArr(data);
        createBlog(blogArr);
        snackBar("data fetch successfully", "success");
    } catch {
        snackBar("error", "error");
    }
}
fetchBlog();

const onSubmitBlog = async (eve) => {
    loader(true)
    eve.preventDefault();
    let createObj = {
        title: titleControl.value,
        body: bodyControl.value,
        userId: userIdControl.value
    };
    try {
        let data = await makeApiCall(POST_URL, "POST", createObj);
        let card = document.createElement('div');
        card.classList = `card mt-3`;
        card.id = data.name;
        card.innerHTML = `<div class="card-header">
                <h3>${createObj.title}</h3>
            </div>
            <div class="card-body">
                <p>${createObj.body}</p>
            </div>
            <div class="card-footer d-flex justify-content-between">
                <button class="btn btn-sm btn-success" onClick="onEdit(this)">Edit</button>
                <button class="btn btn-sm btn-danger" onClick="onRemove(this)">Delete</button>
            </div>`
        blogContainer.append(card);
        blogForm.reset();
        snackBar("blog added successfully", "success");
    } catch {
        snackBar("error", "error");
    }
}

async function onRemove(eve) {
    try {
        loader(true);
        let REMOVE_ID = eve.closest('.card').id;
        let REMOVE_URL = `${BASE_URL}/blog/${REMOVE_ID}.json`;
        let data = await makeApiCall(REMOVE_URL, "DELETE", null)
        eve.closest('.card').remove();
        snackBar("blog delete successfully", "success");
    }
    catch {
        snackBar("error", "error");
    }
}

async function onEdit(eve) {
    try {
        loader(true);
        let EDIT_ID = eve.closest('.card').id;
        localStorage.setItem('EDIT_ID', EDIT_ID);
        let EDIT_URL = `${BASE_URL}/blog/${EDIT_ID}.json`;
        let data = await makeApiCall(EDIT_URL, "GET", null);
        titleControl.value = data.title;
        bodyControl.value = data.body;
        userIdControl.value = data.userId;

        addBtn.classList.add('d-none');
        updateBtn.classList.remove('d-none');
    } catch {

    }
}

const onUpdateBlog = async (eve) => {
    let UPDATE_ID = localStorage.getItem("EDIT_ID");
    let UPDATE_URL = `${BASE_URL}/blog/${UPDATE_ID}.json`;
    let updateObj = {
        title: titleControl.value,
        body: bodyControl.value,
        userId: userIdControl.value
    };
    try {
        loader(true)
        let data = await makeApiCall(UPDATE_URL, "PATCH", updateObj);
        let card = document.getElementById(UPDATE_ID);
        card.querySelector('h3').innerText = updateObj.title;
        card.querySelector('p').innerText = updateObj.body;
        updateBtn.classList.add('d-none');
        addBtn.classList.remove('d-none');
        localStorage.removeItem("EDIT_ID");
        blogForm.reset();
        snackBar("blog Update successfully", "success");
    } catch {
        snackBar(err, "error");
    }
}

updateBtn.addEventListener('click', onUpdateBlog);
blogForm.addEventListener('submit', onSubmitBlog)