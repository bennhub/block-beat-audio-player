document.addEventListener('DOMContentLoaded', function() {
    // Audio elements
    const audioPlayer = document.getElementById('audioPlayer');
    const albumArt = document.getElementById('albumArt');
    const playlistItems = document.querySelectorAll('.playlist li');

    // Control elements
    const playPauseBtn = document.getElementById('playPauseBtn');
    const progressBar = document.getElementById('progressBar');
    const progressFill = document.getElementById('progressFill');
    const currentTimeDisplay = document.getElementById('currentTime');
    const durationDisplay = document.getElementById('duration');
    const volumeSlider = document.getElementById('volumeSlider');

    // Visual elements
    const body = document.body;
    const player = document.querySelector('.player');

    // State tracking
    let isPlaying = false;
    let currentTrackIndex = 0;

    // Utility functions
    function formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    function updatePlayPauseButton() {
        const icon = playPauseBtn.querySelector('i');
        icon.className = isPlaying ? 'fas fa-pause' : 'fas fa-play';
    }


    // Play/Pause functionality
    playPauseBtn.addEventListener('click', function() {
        if (isPlaying) {
            audioPlayer.pause();
        } else {
            audioPlayer.play();
        }
    });

    // Audio event listeners
    audioPlayer.addEventListener('play', function() {
        isPlaying = true;
        updatePlayPauseButton();
    });

    audioPlayer.addEventListener('pause', function() {
        isPlaying = false;
        updatePlayPauseButton();
    });

    audioPlayer.addEventListener('ended', function() {
        isPlaying = false;
        updatePlayPauseButton();

        // Auto-advance to next track
        const nextIndex = (currentTrackIndex + 1) % playlistItems.length;
        playTrack(nextIndex);
    });

    // Progress bar functionality
    audioPlayer.addEventListener('timeupdate', function() {
        if (audioPlayer.duration) {
            const progress = (audioPlayer.currentTime / audioPlayer.duration) * 100;
            progressFill.style.width = `${progress}%`;
            progressBar.value = progress;
            currentTimeDisplay.textContent = formatTime(audioPlayer.currentTime);
        }
    });

    audioPlayer.addEventListener('loadedmetadata', function() {
        durationDisplay.textContent = formatTime(audioPlayer.duration);
        progressBar.max = 100;
    });

    // Seek functionality
    progressBar.addEventListener('input', function() {
        if (audioPlayer.duration) {
            const seekTime = (this.value / 100) * audioPlayer.duration;
            audioPlayer.currentTime = seekTime;
        }
    });

    // Volume control
    volumeSlider.addEventListener('input', function() {
        audioPlayer.volume = this.value;
    });


    // Playlist functionality
    function playTrack(index) {
        const item = playlistItems[index];
        const source = item.getAttribute('data-src');
        const imgSrc = item.getAttribute('data-img');
        const currentSource = audioPlayer.querySelector('source');

        currentSource.src = source;
        albumArt.src = imgSrc;
        audioPlayer.load();

        // Update active playlist item
        playlistItems.forEach(function(item) {
            item.classList.remove('active');
        });
        item.classList.add('active');

        currentTrackIndex = index;

        // Wait for audio to be ready before playing
        audioPlayer.addEventListener('canplay', function playWhenReady() {
            audioPlayer.removeEventListener('canplay', playWhenReady);
            audioPlayer.play().catch(function(error) {
                console.log('Play failed:', error);
            });
        });
    }

    playlistItems.forEach((item, index) => {
        item.addEventListener('click', function() {
            playTrack(index);
        });
    });

    // Keyboard controls
    document.addEventListener('keydown', function(e) {
        switch(e.code) {
            case 'Space':
                e.preventDefault();
                playPauseBtn.click();
                break;
            case 'ArrowLeft':
                e.preventDefault();
                audioPlayer.currentTime = Math.max(0, audioPlayer.currentTime - 10);
                break;
            case 'ArrowRight':
                e.preventDefault();
                audioPlayer.currentTime = Math.min(audioPlayer.duration, audioPlayer.currentTime + 10);
                break;
        }
    });

    // Initialize first track as active
    if (playlistItems.length > 0) {
        playlistItems[0].classList.add('active');
    }

    // Load durations for all tracks
    function loadTrackDurations() {
        playlistItems.forEach((item, index) => {
            const audioSrc = item.getAttribute('data-src');
            const tempAudio = new Audio(audioSrc);

            tempAudio.addEventListener('loadedmetadata', function() {
                const duration = formatTime(tempAudio.duration);
                const durationSpan = item.querySelector('.track-duration');
                if (durationSpan) {
                    durationSpan.textContent = duration;
                }
                item.setAttribute('data-duration', duration);
            });
        });
    }

    // Load durations on page load
    loadTrackDurations();

    // Share/Embed functionality
    const shareBtn = document.getElementById('shareBtn');
    const shareModal = document.getElementById('shareModal');
    const closeModal = document.getElementById('closeModal');
    const copyEmbedBtn = document.getElementById('copyEmbedBtn');
    const copyUrlBtn = document.getElementById('copyUrlBtn');
    const embedCode = document.getElementById('embedCode');
    const shareUrl = document.getElementById('shareUrl');

    // Generate embed code and share URL
    function generateShareContent() {
        const currentUrl = window.location.href;

        // Generate iframe embed code
        const iframeCode = `<iframe src="${currentUrl}" width="620" height="400" frameborder="0" allowtransparency="true" allow="encrypted-media"></iframe>`;

        embedCode.value = iframeCode;
        shareUrl.value = currentUrl;
    }

    // Open share modal
    shareBtn.addEventListener('click', function() {
        generateShareContent();
        shareModal.style.display = 'block';
    });

    // Close share modal
    closeModal.addEventListener('click', function() {
        shareModal.style.display = 'none';
    });

    // Close modal when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target === shareModal) {
            shareModal.style.display = 'none';
        }
    });

    // Copy embed code
    copyEmbedBtn.addEventListener('click', function() {
        embedCode.select();
        embedCode.setSelectionRange(0, 99999);
        navigator.clipboard.writeText(embedCode.value).then(function() {
            copyEmbedBtn.textContent = 'Copied!';
            setTimeout(function() {
                copyEmbedBtn.textContent = 'Copy Embed Code';
            }, 2000);
        }).catch(function() {
            copyEmbedBtn.textContent = 'Copy Failed';
            setTimeout(function() {
                copyEmbedBtn.textContent = 'Copy Embed Code';
            }, 2000);
        });
    });

    // Copy share URL
    copyUrlBtn.addEventListener('click', function() {
        shareUrl.select();
        shareUrl.setSelectionRange(0, 99999);
        navigator.clipboard.writeText(shareUrl.value).then(function() {
            copyUrlBtn.textContent = 'Copied!';
            setTimeout(function() {
                copyUrlBtn.textContent = 'Copy Link';
            }, 2000);
        }).catch(function() {
            copyUrlBtn.textContent = 'Copy Failed';
            setTimeout(function() {
                copyUrlBtn.textContent = 'Copy Link';
            }, 2000);
        });
    });
});
