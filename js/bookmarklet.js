javascript:(function($){
    /* version 1.1 */
    /* https://developer.mozilla.org/en-US/docs/Web/API/Window/btoa */
    function decodeB64(base64) {
        const binString = atob(base64);
        return new TextDecoder().decode(Uint8Array.from(binString, (m) => m.codePointAt(0)));
    };

    const cookieB64 = sessionStorage.getItem('wrappedData');

    const lock = sessionStorage.getItem('wrappedLock');
    if (lock == window.location.href){
        let cookieData;
        if (cookieB64 != null){
            cookieData = decodeB64(cookieB64);
            navigator.clipboard.writeText(cookieData);
        };
        return;
    } else {
        sessionStorage.setItem('wrappedLock', window.location.href)
    };

    const columnSep = '\t';
    const itemSep = ',';
    const lineSep = '\n';
    const autoNext = true;
    const skipSummary = true;
    const mflText = 'Marked for Later';
    const visitPrefix = 'Last visited: ';
    const colNames = [
        'id',
        'title',
        'author',
        'fandom',
        'posted_day',
        'posted_month',
        'posted_year',
        'rating',
        'warnings',
        'categories',
        'status',
        'relationships',
        'characters',
        'freeform',
        'series_id',
        'series_num',
        'series_name',
        'language',
        'words',
        'current_chapters',
        'total_chapters',
        'comments',
        'kudos',
        'bookmarks',
        'hits',
        'marked_for_later',
        'visit_day',
        'visit_month',
        'visit_year',
        'updates',
        'visits',
        'summary'
    ];
    const colString = colNames.join('\t') + '\n';

    function encodeB64(text) {
        const bytes = new TextEncoder().encode(text);
        const binString = Array.from(bytes, (byte) =>
            String.fromCodePoint(byte),
        ).join("");
        return btoa(binString);
    };

    if (cookieB64 != null){
        cookieData = decodeB64(cookieB64);
    } else {
        cookieData = colString;
    };

    function textArray(jq_object){
        let out = [];
        jq_object.each(function(){
            out.push($(this).text());
        });
        return out.join(itemSep);
    };
    function formatNum(html, reg=/[^\d]/g){
        let val = html.text().replaceAll(reg, '');
        if (val == ''){
            return '0';
        } else {
            return val;
        };
    };
    let works = $('.work[role="article"]:Not(.deleted)');
    all_stats = '';
    works.each(function(i){
        if($(this).find('.header').is('.mystery')){
            return;
        };
        let id = this.id.replace('work_', '');
        let head = $(this).find('.header > .heading:not(.fandoms) a');
        let title = $(head[0]).text();
        let authors = Array.from($(this).find('.header > .heading:not(.fandoms) a[rel="author"]'));
        let authorNames = [];
        for (const author of authors){
            authorNames.push($(author).text());
        };
        let author = 'Anonymous';
        if (authorNames != []){
            author = authorNames.join(itemSep);
        };

        let fandoms = textArray($(this).find('.header > .fandoms a'));
        let posted = $(this).find('.datetime').text().split(' ');
        let posted_day = posted[0];
        let posted_month = posted[1];
        let posted_year = posted[2];

        let rating = $(this).find('.rating').text();
        let warnings = textArray($(this).find('.tags > .warnings'));
        let category = $(this).find('.category').text().split(', ').join(itemSep);
        let wip = $(this).find('.iswip').text();

        let relationships = textArray($(this).find('.tags > .relationships'));
        let characters= textArray($(this).find('.tags > .characters'));
        let freeforms = textArray($(this).find('.tags > .freeforms'));

        let summary = "";
        if (!skipSummary){
            summary = textArray($(this).find('.summary p'));
        };

        let links = [];
        $(this).find('.series a').each(function(){
            links.push($(this).attr('href').replaceAll(/[^\d]/g, ''));
        });
        let series_id = links.join(itemSep);
        let series_num = textArray($(this).find('.series strong'));
        let series_name = textArray($(this).find('.series a'));

        let lang = $(this).find('.stats > dd.language').text();
        let words = formatNum($(this).find('.stats > dd.words'));
        let chapters = formatNum($(this).find('.stats > dd.chapters'), /[^\d"^\/]/g).split('/');
        let chapters_curr = chapters[0];
        let chapters_total = chapters[1];
        let comments = formatNum($(this).find('.stats > dd.comments'));
        let kudos = formatNum($(this).find('.stats > dd.kudos'));
        let bookmarks = formatNum($(this).find('.stats > dd.bookmarks'));
        let hits = formatNum($(this).find('.stats > dd.hits'));
        let visit_text = $(this).find('.user > .viewed')[0].outerText;
        visit_data = visit_text.trim().split(/\(|\)/);
        let mfl = '';
        if (visit_text.search(mflText) != -1){
            mfl = "Marked for Later.";
        };
        let last_visit = visit_data[0].replace(visitPrefix, '').split(' ');
        let visit_day = last_visit[0];
        let visit_month = last_visit[1];
        let visit_year = last_visit[2];
        let version = visit_data[1];
        let visit_count = visit_data[2].replace('once', 1).replaceAll(/[^\d]/g, '');
        let work_stats = [id, title, author, fandoms, posted_day, posted_month, posted_year, rating, warnings, category, wip, relationships, characters, freeforms, series_id, series_num, series_name, lang, words, chapters_curr, chapters_total, comments, kudos, bookmarks, hits, mfl, visit_day, visit_month, visit_year, version, visit_count, summary];
        work_stats = work_stats.map((a) => String(a).replaceAll(columnSep, ' ').replaceAll(lineSep, ' '));
        all_stats += work_stats.join(columnSep) + lineSep;
    });
    
    navigator.clipboard.writeText(cookieData + all_stats);
    
    sessionStorage.setItem('wrappedData', encodeB64(cookieData + all_stats));
    
    if (autoNext){
        nextButton = $('.pagination:first .next a')[0];
        if (nextButton != undefined){
            nextButton.click();
        } else {
            alert('done!');
        };
        
    };
})(jQuery);