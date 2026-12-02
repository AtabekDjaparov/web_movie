const form = document.getElementById("form");
const queryInput = document.getElementById("query");
const container = document.getElementById("movies");
const statusText = document.getElementById("status");

// Номер последнего запроса: защищает от путаницы при быстрых поисках
let lastRequest = 0;

// Создаёт HTML-элемент с текстом (чтобы не повторять один и тот же код)
function createElement(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}

async function searchMovies(query) {
  const requestNumber = ++lastRequest;
  statusText.textContent = "Поиск...";
  container.replaceChildren(); // очищаем старые результаты

  try {
    const url = "https://itunes.apple.com/search?media=movie&limit=12&term=" + encodeURIComponent(query);
    const response = await fetch(url);
    if (!response.ok) throw new Error("Ошибка сервера");
    const data = await response.json();

    // Если уже начали новый поиск, старый ответ не показываем
    if (requestNumber !== lastRequest) return;

    if (data.resultCount === 0) {
      statusText.textContent = "Ничего не найдено";
      return;
    }
    statusText.textContent = "";

    // data.results — массив фильмов. Для каждого создаём карточку
    data.results.forEach(function (movie) {
      const card = document.createElement("div");
      card.className = "movie";

      const poster = document.createElement("img");
      poster.src = (movie.artworkUrl100 || "").replace("100x100", "300x450");
      poster.alt = movie.trackName;

      const year = movie.releaseDate ? movie.releaseDate.slice(0, 4) : "—";
      const description = movie.shortDescription || movie.longDescription || "Описания нет";

      const link = createElement("a", "▶ Подробнее →");
      link.href = movie.trackViewUrl;
      link.target = "_blank"; // открыть в новой вкладке

      const info = document.createElement("div");
      info.append(
        createElement("h2", movie.trackName),
        createElement("small", year + " · " + movie.primaryGenreName),
        createElement("p", description.slice(0, 110) + (description.length > 110 ? "…" : "")),
        link
      );

      card.append(poster, info);
      container.append(card);
    });
  } catch (error) {
    if (requestNumber !== lastRequest) return;
    statusText.textContent = "Не удалось выполнить поиск. Проверьте интернет.";
    console.error(error);
  }
}

form.addEventListener("submit", function (event) {
  event.preventDefault(); // чтобы страница не перезагружалась
  const query = queryInput.value.trim();
  if (query) searchMovies(query);
});
