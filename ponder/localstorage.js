const STORAGE_KEY = 'songs';
const songForm = document.getElementById('song-form');
const songList = document.getElementById('song-list');

function getSongs() {
    const songs = localStorage.getItem(STORAGE_KEY);
    return songs ? JSON.parse(songs) : [];
}

function saveSongs(title, artist) {
    const songs = getSongs();
    songs.push({ title, artist });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(songs));
}

function removeSong(index) {
    const songs = getSongs();
    songs.splice(index, 1);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(songs));
    renderSongs();
}  
// lists each song with a button to remove it from the list and local storage
function renderSongs() {
    const songs = getSongs();
    songList.innerHTML = '';
    songs.forEach((song) => {
        const li = document.createElement('li');
        li.textContent = `${song.title} by ${song.artist}`;
        const removeButton = document.createElement('button');
        removeButton.textContent = 'Remove';
        li.appendChild(removeButton);
        songList.appendChild(li);
        removeButton.addEventListener('click', () => {
            const index = songs.indexOf(song);
            removeSong(index);
        }) 
    });
}

songForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const title = document.getElementById('song').value;
    const artist = document.getElementById('artist').value;
    saveSongs(title, artist);
    renderSongs();
    songForm.reset();
});

renderSongs();