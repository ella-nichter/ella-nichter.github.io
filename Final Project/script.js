let tbrBooks = JSON.parse(localStorage.getItem("tbrBooks")) || [];
let finishedBooks = JSON.parse(localStorage.getItem("finishedBooks")) || [];

let selectedGenre = "";
let selectedVibe = "";


/* HOME PAGE */

function changeQuote() {
    const quoteDisplay = document.getElementById("book-quote");

    const quotes = [
        "“A reader lives a thousand lives before he dies.”",
        "“Books are a uniquely portable magic.”",
        "“Reading is dreaming with open eyes.”",
        "“There is no friend as loyal as a book.”"
    ];

    const randomNumber = Math.floor(Math.random() * quotes.length);

    quoteDisplay.innerText = quotes[randomNumber];
}


/* TBR PAGE */

function addBook() {
    const titleInput = document.getElementById("book-title-input");
    const authorInput = document.getElementById("book-author-input");
    const genreInput = document.getElementById("book-genre-input");

    const title = titleInput.value.trim();
    const author = authorInput.value.trim();
    const genre = genreInput.value.trim();

    if (title === "" || author === "" || genre === "") {
        alert("Please fill out the title, author, and genre.");
        return;
    }

    const newBook = {
        title: title,
        author: author,
        genre: genre
    };

    tbrBooks.push(newBook);

    localStorage.setItem("tbrBooks", JSON.stringify(tbrBooks));

    titleInput.value = "";
    authorInput.value = "";
    genreInput.value = "";

    renderTBR();
}
/* CURRENTLY READING BOOK */

let currentBook = JSON.parse(localStorage.getItem("currentBook")) || {
    title: "Book Title",
    author: "Author Name",
    genre: "Genre Name"
};

function showNewBookForm() {
    const newBookForm = document.getElementById("new-book-form");

    if (newBookForm.style.display === "grid") {
        newBookForm.style.display = "none";
    } else {
        newBookForm.style.display = "grid";
    }
}

function saveCurrentBook() {
    const titleInput = document.getElementById("current-book-title-input");
    const authorInput = document.getElementById("current-book-author-input");
    const genreInput = document.getElementById("current-book-genre-input");

    const title = titleInput.value.trim();
    const author = authorInput.value.trim();
    const genre = genreInput.value.trim();

    if (title === "" || author === "" || genre === "") {
        alert("Please fill out the title, author, and genre.");
        return;
    }

    currentBook = {
        title: title,
        author: author,
        genre: genre
    };

    localStorage.setItem("currentBook", JSON.stringify(currentBook));

    updateCurrentBook();

    titleInput.value = "";
    authorInput.value = "";
    genreInput.value = "";

    document.getElementById("new-book-form").style.display = "none";
}

function updateCurrentBook() {
    const currentTitle = document.getElementById("current-title");
    const currentAuthor = document.getElementById("current-author");
    const currentGenre = document.getElementById("current-genre");
    const currentBookCoverText = document.getElementById("current-book-cover-text");

    if (currentTitle !== null) {
        currentTitle.innerText = currentBook.title;
        currentAuthor.innerText = "Author: " + currentBook.author;
        currentGenre.innerText = "Genre: " + currentBook.genre;
        currentBookCoverText.innerText = currentBook.title;
    }
}

function renderTBR() {
    const bookList = document.getElementById("tbr-list");
    const tbrCount = document.getElementById("tbr-count");

    if (bookList === null) {
        return;
    }

    bookList.innerHTML = "";

    for (let i = 0; i < tbrBooks.length; i++) {
        const book = tbrBooks[i];

        const bookItem = document.createElement("li");
        bookItem.classList.add("tbr-book");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";

        checkbox.addEventListener("change", function () {
            markBookFinished(i);
        });

        const titleText = document.createElement("p");
        titleText.innerText = book.title;

        const authorText = document.createElement("p");
        authorText.innerText = book.author;

        const genreText = document.createElement("p");
        genreText.innerText = book.genre;

        bookItem.appendChild(checkbox);
        bookItem.appendChild(titleText);
        bookItem.appendChild(authorText);
        bookItem.appendChild(genreText);

        bookList.appendChild(bookItem);
    }

    tbrCount.innerText = tbrBooks.length;
}

function markBookFinished(bookIndex) {
    const finishedBook = tbrBooks[bookIndex];

    finishedBooks.push(finishedBook);
    tbrBooks.splice(bookIndex, 1);

    localStorage.setItem("tbrBooks", JSON.stringify(tbrBooks));
    localStorage.setItem("finishedBooks", JSON.stringify(finishedBooks));

    renderTBR();
    updateBooksRead();
}


/* BOOK PICKER PAGE */

function chooseGenre(genre, button) {
    selectedGenre = genre;

    const genreButtons = document.querySelectorAll(".genre-button");

    for (let i = 0; i < genreButtons.length; i++) {
        genreButtons[i].classList.remove("selected-genre");
    }

    button.classList.add("selected-genre");
}

function chooseVibe(vibe, button) {
    selectedVibe = vibe;

    const vibeButtons = document.querySelectorAll(".vibe-button");

    for (let i = 0; i < vibeButtons.length; i++) {
        vibeButtons[i].classList.remove("selected-vibe");
    }

    button.classList.add("selected-vibe");
}

async function generateRecommendation() {
    const recommendationTitle = document.getElementById("recommendation-title");
    const recommendationAuthor = document.getElementById("recommendation-author");
    const recommendationGenre = document.getElementById("recommendation-genre");
    const recommendationCover = document.getElementById("recommendation-cover-image");

    if (selectedGenre === "" || selectedVibe === "") {
        recommendationTitle.innerText = "Choose a genre and a vibe first!";
        recommendationAuthor.innerText = "";
        recommendationGenre.innerText = "";
        return;
    }

    const genreSearchTerms = {
        Romance: "romance",
        Thriller: "thriller",
        Fantasy: "fantasy",
        Mystery: "mystery",
        "Science Fiction": "science fiction",
        Romantasy: "romantic fantasy"
    };

    const vibeSearchTerms = {
        Cozy: "cozy",
        Classic: "classics",
        "Fall in Love": "love",
        "High Stakes": "adventure",
        "New Worlds": "imaginary worlds"
    };

    const genreSearch = genreSearchTerms[selectedGenre];
    const vibeSearch = vibeSearchTerms[selectedVibe];

    recommendationTitle.innerText = "Finding your next read...";
    recommendationAuthor.innerText = "";
    recommendationGenre.innerText = "";
    recommendationCover.style.display = "none";

    const searchQuery =
        'subject:"' + genreSearch +
        '" AND subject:"' + vibeSearch +
        '" AND language:eng';

    const apiUrl =
        "https://openlibrary.org/search.json?q=" +
        encodeURIComponent(searchQuery) +
        "&fields=title,author_name,cover_i&limit=30";

    try {
        const response = await fetch(apiUrl);
        const data = await response.json();

        let booksWithCovers = [];

        for (let i = 0; i < data.docs.length; i++) {
            const book = data.docs[i];

            if (book.title && book.author_name && book.cover_i) {
                booksWithCovers.push(book);
            }
        }

        if (booksWithCovers.length === 0) {
            recommendationTitle.innerText = "No match found — try another vibe!";
            recommendationAuthor.innerText = "";
            recommendationGenre.innerText = "";
            return;
        }

        const randomNumber = Math.floor(Math.random() * booksWithCovers.length);
        const chosenBook = booksWithCovers[randomNumber];

        recommendationTitle.innerText = chosenBook.title;

        recommendationAuthor.innerText =
            "By " + chosenBook.author_name[0] +
            " — chosen for a " + selectedVibe.toLowerCase() + " reading mood.";

        recommendationGenre.innerText =
            selectedGenre + " recommendation from Open Library";

        recommendationCover.src =
            "https://covers.openlibrary.org/b/id/" +
            chosenBook.cover_i +
            "-L.jpg";

        recommendationCover.alt = "Cover of " + chosenBook.title;
        recommendationCover.style.display = "block";
    } catch (error) {
        recommendationTitle.innerText = "Something went wrong. Try again!";
        recommendationAuthor.innerText = "";
        recommendationGenre.innerText = "";
    }
}

/* STATS PAGE */

function updateBooksRead() {
    const booksReadDisplay = document.getElementById("books-read-display");
    const statsBooksRead = document.getElementById("stats-books-read");

    if (booksReadDisplay !== null) {
        booksReadDisplay.innerText = finishedBooks.length;
    }

    if (statsBooksRead !== null) {
        statsBooksRead.innerText = finishedBooks.length;
    }

    renderStats();
}
function deleteFinishedBook(bookIndex) {
    finishedBooks.splice(bookIndex, 1);

    localStorage.setItem("finishedBooks", JSON.stringify(finishedBooks));

    updateBooksRead();
}
function renderStats() {
    const favoriteGenreDisplay = document.getElementById("favorite-genre-display");
    const genreChart = document.getElementById("genre-chart");
    const finishedBooksList = document.getElementById("finished-books-list");

    if (favoriteGenreDisplay === null) {
        return;
    }

    if (finishedBooks.length === 0) {
        favoriteGenreDisplay.innerText = "No books yet";
        genreChart.innerHTML = "<p id='genre-chart-message'>Finish a book from your TBR to see your genre chart!</p>";
        finishedBooksList.innerHTML = "<li id='finished-books-message'>Your finished books will appear here.</li>";
        return;
    }

    let genreCounts = {};

    for (let i = 0; i < finishedBooks.length; i++) {
        const genre = finishedBooks[i].genre;

        if (genreCounts[genre] === undefined) {
            genreCounts[genre] = 1;
        } else {
            genreCounts[genre] = genreCounts[genre] + 1;
        }
    }

    let favoriteGenre = "";
    let highestGenreCount = 0;

    for (let genre in genreCounts) {
        if (genreCounts[genre] > highestGenreCount) {
            favoriteGenre = genre;
            highestGenreCount = genreCounts[genre];
        }
    }

    favoriteGenreDisplay.innerText = favoriteGenre;

    genreChart.innerHTML = "";

    for (let genre in genreCounts) {
        const barRow = document.createElement("div");
        barRow.classList.add("genre-bar-row");

        const genreName = document.createElement("p");
        genreName.innerText = genre;

        const barBackground = document.createElement("div");
        barBackground.classList.add("genre-bar-background");

        const barFill = document.createElement("div");
        barFill.classList.add("genre-bar-fill");

        const barWidth = (genreCounts[genre] / highestGenreCount) * 100;
        barFill.style.width = barWidth + "%";

        const genreNumber = document.createElement("p");
        genreNumber.innerText = genreCounts[genre];

        barBackground.appendChild(barFill);

        barRow.appendChild(genreName);
        barRow.appendChild(barBackground);
        barRow.appendChild(genreNumber);

        genreChart.appendChild(barRow);
    }

    finishedBooksList.innerHTML = "";

    for (let i = finishedBooks.length - 1; i >= 0; i--) {
        const book = finishedBooks[i];

        const bookItem = document.createElement("li");
        bookItem.classList.add("finished-book");

        const title = document.createElement("p");
        title.classList.add("finished-book-title");
        title.innerText = book.title;

        const details = document.createElement("p");
        details.classList.add("finished-book-details");
        details.innerText = "By " + book.author + " • " + book.genre;

        const deleteButton = document.createElement("button");
deleteButton.classList.add("delete-finished-book-button");
deleteButton.innerText = "Remove";

deleteButton.addEventListener("click", function () {
    deleteFinishedBook(i);
});

bookItem.appendChild(title);
bookItem.appendChild(details);
bookItem.appendChild(deleteButton);

finishedBooksList.appendChild(bookItem);
    }
}


/* RUNS WHEN EACH PAGE OPENS */

renderTBR();
updateBooksRead();
updateCurrentBook();