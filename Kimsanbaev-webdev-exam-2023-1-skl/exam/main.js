'use strict';

const ROUTE_LIST_URL = new URL("http://exam-2023-1-api.std-900.ist.mospolytech.ru/api/routes");
ROUTE_LIST_URL.searchParams.append('api_key', "dc8609d7-7ac0-4bfc-99a0-f513824c0b13");

const selectedButtons = {
    route: null,
    guide: null
};

async function getRouteList() {
        let response = await fetch(ROUTE_LIST_URL.toString());
        let content = await response.json();
        return content;
    }

async function routeListUpload() {
    try {
        const routeData = await getRouteList();
        let currentPage = 1;
        let rows = 10;
        let searchQuery = "";

        function handleSearchInput(event) {
            searchQuery = event.target.value.trim().toLowerCase();
            displayList(routeData, rows, currentPage);
        }

        function displayList(arrData, rowPerPage, page) {
            let routeTable = document.querySelector('.table > tbody');
            routeTable.innerHTML = "";
            page--;

            const start = rowPerPage * page;
            const end = start + rowPerPage;
            const paginatedData = arrData.filter(route => route.name.toLowerCase().includes(searchQuery)).slice(start, end);

            paginatedData.forEach(route => {
                let row = routeTable.insertRow();
                let nameCell = row.insertCell(0);
                let descriptionCell = row.insertCell(1);
                let mainObjectCell = row.insertCell(2);
                let selectCell = row.insertCell(3);

                nameCell.textContent = route.name;

                let tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
                let tooltipList = tooltipTriggerList.map(function (tooltipTriggerEl) {
                    return new bootstrap.Tooltip(tooltipTriggerEl)
                });

                let shortDescription = route.description.split(' ').slice(0, 5).join(' ') + '...';
                descriptionCell.innerHTML = `<span data-bs-toggle="tooltip" data-bs-placement="top" title="${route.description}">${shortDescription}</span>`;

                let shortMainObject = route.mainObject.split(' ').slice(0, 5).join(' ') + '...';
                mainObjectCell.innerHTML = `<span data-bs-toggle="tooltip" data-bs-placement="top" title="${route.mainObject}">${shortMainObject}</span>`;

                let selectButton = document.createElement("button");
                selectButton.textContent = "Выбрать";
                selectButton.classList.add("btn", "btn-primary");
                selectButton.addEventListener("click", async () => {
                    try {
                        const guides = await getGuidesList(route.id);

                        const guidesSection = document.querySelector('.guides');
                        if (guidesSection.style.display === 'block') {
                            guidesSection.style.display = 'none';
                        } else {
                            guidesUpload(guides);
                            guidesSection.style.display = 'block';
                        }
                        handleRouteSelection(route, row);
                    } catch {
                        showNotification("Произошла ошибка при загрузке списка гидов", "failure");
                    }
                    let routeName = route.name;
                    let guidesHeader = document.querySelector('.guides-header');
                    guidesHeader.innerHTML = `<b>Доступные гиды по маршруту </b><b>${routeName}</b>`;
                });
                selectCell.appendChild(selectButton);
            });

        }

        function displayPagination(arrData, rowPerPage) {
            let paginationElement = document.querySelector(".pagination");
            let pagesCount = Math.ceil(arrData.length / rowPerPage);
            paginationElement.innerHTML = '';

            for (let i = 1; i <= pagesCount; i++) {
                let paginationItem = document.createElement("li");
                paginationItem.classList.add("page-item");
                let paginationLink = document.createElement("a");
                paginationLink.classList.add("page-link");
                paginationLink.href = "#";
                paginationLink.textContent = i;
                paginationLink.addEventListener("click", (event) => {
                    event.preventDefault();
                    currentPage = i;
                    displayList(routeData, rows, currentPage);
                });
                paginationItem.appendChild(paginationLink);
                paginationElement.appendChild(paginationItem);
            }
        }

        document.getElementById('searchInput').addEventListener('input', handleSearchInput);
        displayList(routeData, rows, currentPage);
        displayPagination(routeData, rows);
    }
    catch {
        showNotification("Произошла ошибка при загрузке списка маршрутов", "failure");
    }
}

routeListUpload();

let selectedItem = false;

function showNotification(text, category) {
    let messageBox = document.querySelector(".alert");
    messageBox.classList.add("position-fixed", "bottom-5", "end-0", "m-5")
    let newMessage = document.createElement('div');

    if (category === "failure") {
        newMessage.classList.add("alert-failure");
    } else if (category === "successfully") {
        newMessage.classList.add("alert-succesfully");
    }

    newMessage.innerHTML = text;
    messageBox.append(newMessage);
    setTimeout(() => newMessage.remove(), 5000);
}

async function getGuidesList(routeId) {
    const GUIDES_LIST_URL = new URL(`http://exam-2023-1-api.std-900.ist.mospolytech.ru/api/routes/${routeId}/guides`);
    GUIDES_LIST_URL.searchParams.append('api_key', "dc8609d7-7ac0-4bfc-99a0-f513824c0b13");

    let response = await fetch(GUIDES_LIST_URL.toString());
    let content = await response.json();
    return content;
}

function guidesUpload(guides) {
    let guidesTable = document.getElementById('guidesBody');
    let guidesTableBody = guidesTable.querySelector('tbody');
    guidesTableBody.innerHTML = "";

    guides.forEach(guide => {
        let row = guidesTableBody.insertRow();

        let photoCell = row.insertCell(0);
        let nameCell = row.insertCell(1);
        let languageCell = row.insertCell(2);
        let experienceCell = row.insertCell(3);
        let costCell = row.insertCell(4);
        let selectGuideCell = row.insertCell(5);

        let photoImg = document.createElement("img");
        photoImg.src = "images/guide-img.png";
        photoImg.alt = "guide-img";
        photoImg.classList.add("guide-img");
        photoCell.appendChild(photoImg);


        nameCell.textContent = guide.name;
        languageCell.textContent = guide.language;
        experienceCell.textContent = guide.workExperience;
        costCell.textContent = guide.pricePerHour + " руб/час";

        let selectGuideButton = document.createElement("button");
        selectGuideButton.textContent = "Выбрать";
        selectGuideButton.classList.add("btn", "btn-primary");
        selectGuideButton.addEventListener("click", async () => {
            handleGuideSelection(guide, row)
        });
        selectGuideCell.appendChild(selectGuideButton);
    });

}

async function handleRouteSelection(route, row) {
    const previousSelectedRow = document.querySelector('.table-primary');
    if (previousSelectedRow === row) {
        selectedButtons.route = null;
        localStorage.removeItem('selectedRoute');
        row.classList.remove("table-primary");

        const guidesSection = document.querySelector('.guides');
        guidesSection.style.display = 'none';
    } else {
        if (previousSelectedRow) {
            previousSelectedRow.classList.remove("table-primary");
        }
        selectedButtons.route = route;
        localStorage.setItem('selectedRoute', JSON.stringify(route));
        console.log("Выбран маршрут: " + route.name);
        row.classList.add("table-primary");

        const guides = await getGuidesList(route.id);
        guidesUpload(guides);
        const guidesSection = document.querySelector('.guides');
        guidesSection.style.display = 'block';

        const routeNameElement = document.querySelector('.route-name');
        routeNameElement.innerHTML = `Название маршрута: <b>${route.name}</b>`;
    }
    if (!selectedItem) {
        showNotification("Маршрут выбран", "successfully");
        selectedItem = true;
    } else {
        showNotification("Маршрут сброшен", "failure");
        selectedItem = false;
    }
}



function handleGuideSelection(guide, row) {
    const previousSelectedRow = document.querySelector('.table-primary');
    if (previousSelectedRow === row) {
        row.classList.remove("table-primary");
    } else {
        if (previousSelectedRow) {
            previousSelectedRow.classList.remove("table-primary");
        }
        console.log("Выбран гид: " + guide.name);
        row.classList.add("table-primary");

        const guideNameElement = document.querySelector('.guide-name');
        guideNameElement.innerHTML = `ФИО гида: <b>${guide.name}</b>`;
    }
    if (!selectedItem) {
        showNotification("Выбор гида сброшен", "failure");
        selectedItem = true;
    } else {
        showNotification("Гид выбран", "successfully");
        selectedItem = false;
    }
}