import { useEffect, useMemo, useState } from "react";
import "./App.css";
import { deleteListItem, getAllListItems, type ListItemDB } from "./listDAO";
import { ApiGuard } from "./ApiGuard";
import Login from "./Login";
import ListItemRow, { AddRow } from "./ListItem";
import refresh from "./assets/refresh.svg";
import { parseTags } from "./tags";
import Icon from "@mdi/react";
import { mdiCloseBoxMultipleOutline } from "@mdi/js";

function App() {
  const [listItems, setListItems] = useState<ListItemDB[]>([]);
  const [noteToAdd, setNoteToAdd] = useState("");
  const [tagToAdd, setTagToAdd] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  useEffect(() => {
    async function getAllFromDb() {
      setListItems(await getAllListItems());
    }
    getAllFromDb();
  }, [refreshKey]);

  const tags = useMemo(
    () =>
      [
        ...new Set(listItems.flatMap((item) => parseTags(item.tag ?? ""))),
      ].sort(),
    [listItems],
  );
  const filteredItems = selectedTag
    ? listItems.filter((item) =>
        parseTags(item.tag ?? "").includes(selectedTag),
      )
    : listItems;

  const apiKey = window.localStorage.getItem("listappkey");

  if (!apiKey) return <Login />;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        padding: "1rem",
        maxWidth: "100vw",
        justifyItems: "start",
      }}
    >
      <ApiGuard>
        <h1 style={{ textAlign: "center", marginBottom: "1rem" }}>
          To-do List
        </h1>
        <div className="list-toolbar">
          <div className="tag-filters" aria-label="Filter by tag">
            <button
              type="button"
              className={
                selectedTag === null ? "tag-filter selected" : "tag-filter"
              }
              aria-pressed={selectedTag === null}
              onClick={() => setSelectedTag(null)}
            >
              All
            </button>
            {tags.map((tag) => (
              <button
                type="button"
                className={
                  selectedTag === tag ? "tag-filter selected" : "tag-filter"
                }
                aria-pressed={selectedTag === tag}
                key={tag}
                onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
              >
                {tag}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="completed-button"
            aria-label="Delete all completed"
            onClick={async () => {
              filteredItems.forEach(async (item) => {
                if (item.status === "complete" && item.id) {
                  await deleteListItem(item.id);
                }
                setRefreshKey((state) => state + 1);
              });
            }}
          >
            <Icon
              path={mdiCloseBoxMultipleOutline}
              size={"32px"}
              color={"#f58012"}
            />
          </button>
          <button
            type="button"
            className="refresh-button"
            aria-label="Refresh list"
            onClick={() => setRefreshKey((state) => state + 1)}
          >
            <img src={refresh} />
          </button>
        </div>
        <div style={{ marginTop: "0.5rem" }}>
          {filteredItems.map((item) => (
            <ListItemRow
              key={item.id}
              item={item}
              refreshKey={refreshKey}
              setRefreshKey={setRefreshKey}
            />
          ))}
          <AddRow
            noteToAdd={noteToAdd}
            setNoteToAdd={setNoteToAdd}
            tagToAdd={tagToAdd}
            setTagToAdd={setTagToAdd}
            refreshKey={refreshKey}
            setRefreshKey={setRefreshKey}
            selectedTag={selectedTag}
          />
        </div>
      </ApiGuard>
    </div>
  );
}

export default App;
