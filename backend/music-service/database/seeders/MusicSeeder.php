<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Music;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;

class MusicSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $categories = Category::all()->keyBy('slug');

        if ($categories->isEmpty()) {
            $this->command->warn('No categories. Run CategorySeeder first.');
            return;
        }

        // Fixtures
        $fixturesDir = database_path('seeders/fixtures');
        $audioFiles  = File::isDirectory($fixturesDir . '/music')
            ? File::files($fixturesDir . '/music') : [];
        $coverFiles  = File::isDirectory($fixturesDir . '/covers')
            ? File::files($fixturesDir . '/covers') : [];

        if (empty($audioFiles)) {
            $this->command->warn('No audio fixtures — seeding metadata only (url = null).');
        }

        // Music
        $tracks = [
            'rock' => [
                ['Bohemian Rhapsody',          'Queen',             1975],
                ['Stairway to Heaven',         'Led Zeppelin',      1971],
                ['Comfortably Numb',           'Pink Floyd',        1979],
                ['Come Together',              'The Beatles',       1969],
                ['Back in Black',              'AC/DC',             1980],
                ['Smells Like Teen Spirit',    'Nirvana',           1991],
                ['Sweet Child O\' Mine',       'Guns N\' Roses',    1987],
                ['Hotel California',           'Eagles',            1976],
                ['Imagine',                    'John Lennon',       1971],
                ['Paint It Black',             'The Rolling Stones', 1966],
            ],
            'rap' => [
                ['Lose Yourself',              'Eminem',            2002],
                ['Juicy',                      'The Notorious B.I.G.', 1994],
                ['N.Y. State of Mind',         'Nas',               1994],
                ['99 Problems',                'JAY-Z',             2003],
                ['Ms. Jackson',                'Outkast',           2000],
                ['Still D.R.E.',               'Dr. Dre',           1999],
                ['C.R.E.A.M.',                 'Wu-Tang Clan',      1993],
                ['Stan',                       'Eminem',            2000],
                ['Alright',                    'Kendrick Lamar',    2015],
                ['Passin\' Me By',             'The Pharcyde',      1992],
            ],
            'jazz' => [
                ['So What',                    'Miles Davis',       1959],
                ['Giant Steps',                'John Coltrane',     1960],
                ['Take Five',                  'Dave Brubeck',      1959],
                ['Waltz for Debby',            'Bill Evans',        1961],
                ['What a Wonderful World',     'Louis Armstrong',   1967],
                ['My Favorite Things',         'John Coltrane',     1965],
                ['Round Midnight',             'Thelonious Monk',   1947],
                ['Autumn Leaves',              'Bill Evans',        1959],
                ['Sing, Sing, Sing',           'Benny Goodman',     1937],
                ['Summertime',                 'Ella Fitzgerald',   1958],
            ],
            'hip-hop' => [
                ['HUMBLE.',                    'Kendrick Lamar',    2017],
                ['Sicko Mode',                 'Travis Scott',      2018],
                ['God\'s Plan',                'Drake',             2018],
                ['Bad and Boujee',             'Migos',             2016],
                ['XO Tour Llif3',              'Lil Uzi Vert',      2017],
                ['Hotline Bling',              'Drake',             2015],
                ['DNA.',                       'Kendrick Lamar',    2017],
                ['Bodak Yellow',               'Cardi B',           2017],
                ['Mask Off',                   'Future',            2017],
                ['Congratulations',            'Post Malone',       2016],
            ],
            'classical' => [
                ['Symphony No. 5',             'Beethoven',         1808],
                ['Eine kleine Nachtmusik',     'Mozart',            1787],
                ['Brandenburg Concerto No. 3', 'Bach',              1721],
                ['Nocturne Op. 9 No. 2',       'Chopin',            1832],
                ['The Four Seasons: Spring',   'Vivaldi',           1725],
                ['Moonlight Sonata',           'Beethoven',         1801],
                ['Canon in D',                 'Pachelbel',         1680],
                ['Clair de Lune',              'Debussy',           1905],
                ['The Nutcracker: Waltz of the Flowers', 'Tchaikovsky', 1892],
                ['Rhapsody in Blue',           'Gershwin',          1924],
            ],
            'electronic' => [
                ['Strobe',                     'deadmau5',          2009],
                ['One More Time',              'Daft Punk',         2000],
                ['Windowlicker',               'Aphex Twin',        1999],
                ['Roygbiv',                    'Boards of Canada',  1998],
                ['Kerala',                     'Bonobo',            2016],
                ['Around the World',           'Daft Punk',         1997],
                ['Opus',                       'Eric Prydz',        2015],
                ['Language',                   'Porter Robinson',   2012],
                ['Ghosts \'n\' Stuff',         'deadmau5',          2008],
                ['Midnight City',              'M83',               2011],
            ],
            'pop' => [
                ['Billie Jean',                'Michael Jackson',   1982],
                ['Like a Prayer',              'Madonna',           1989],
                ['Dancing Queen',              'ABBA',              1976],
                ['Shake It Off',               'Taylor Swift',      2014],
                ['bad guy',                    'Billie Eilish',     2019],
                ['Blinding Lights',            'The Weeknd',        2019],
                ['Rolling in the Deep',        'Adele',             2010],
                ['Uptown Funk',                'Mark Ronson',       2014],
                ['Shape of You',               'Ed Sheeran',        2017],
                ['Levitating',                 'Dua Lipa',          2020],
            ],
        ];

        $audioIndex = 0;
        $coverIndex = 0;
        $created = 0;

        foreach ($tracks as $slug => $items) {
            $category = $categories->get($slug);
            if (!$category) {
                $this->command->warn("Category not found: {$slug}");
                continue;
            }

            foreach ($items as [$title, $artist, $year]) {
                // audio
                $audioPath = null;
                if (!empty($audioFiles)) {
                    $file = $audioFiles[$audioIndex % count($audioFiles)];
                    $filename = 'track_' . uniqid() . '_' . $audioIndex . '.' . $file->getExtension();
                    Storage::disk('public')->putFileAs('music', $file->getPathname(), $filename);
                    $audioPath = 'music/' . $filename;
                    $audioIndex++;
                }

                // cover
                $coverPath = null;
                if (!empty($coverFiles)) {
                    $cover = $coverFiles[$coverIndex % count($coverFiles)];
                    $filename = 'cover_' . uniqid() . '_' . $coverIndex . '.' . $cover->getExtension();
                    Storage::disk('public')->putFileAs('covers', $cover->getPathname(), $filename);
                    $coverPath = 'covers/' . $filename;
                    $coverIndex++;
                }

                // create a music record
                Music::updateOrCreate(
                    ['title' => $title, 'artist' => $artist],
                    [
                        'category_id' => (string) $category->_id,
                        'year'        => $year,
                        'url'         => $audioPath,
                        'cover_url'   => $coverPath,

                        'views_count' => rand(0, 5000),
                        'likes_count' => 0,
                    ],
                );

                $created++;
            }
        }

        $this->command->info("Music seeded: {$created} tracks across " . count($tracks) . ' categories');
    }
}
