"""The daily quizzes by subject (see `themes` in assets/rounds.js): one list for every page that links to them."""
SUBJECTS = [('superhero', 'Superheroes', 'Marvel, DC, Batman and Superman'), ('movies', 'Films', 'From Hogwarts to a galaxy far away'),
            ('tv', 'TV series', 'Friends, The Office, Breaking Bad and more'), ('bollywood', 'Bollywood', 'Classics, songs, lines and new hits'),
            ('geography', 'Geography', 'Countries, capitals, rivers'),
            ('history', 'History', 'Kings, wars and Vikings'), ('science', 'Science', 'Bodies, planets and test tubes'),
            ('sport', 'Sport', 'Football, Formula 1 and the rest'), ('tech', 'Technology', 'Computers, code and the internet')]

def cards():
    return '<div class="daily-subjects">' + ''.join(
        f'<a class="daily-subject" data-daily="{key}" href="/quiz.html?category={key}&amp;mode=daily"><strong>{title}</strong><span>{about}</span></a>'
        for key, title, about in SUBJECTS) + '</div>'
