import { useEffect, useState } from "react";
import { api, readImage } from "../utils/api";

const fail = (err) => window.alert(err.message);
const useList = (path) => {
  const [list, setList] = useState([]);
  const load = () => api(path).then(setList).catch(fail);
  useEffect(() => {
    load();
  }, []);
  return [list, load];
};
const Avatar = ({ src }) =>
  src ? (
    <img className="avatar" src={src} alt="" />
  ) : (
    <span className="avatar" />
  );

export function Posts({ me }) {
  const [posts, load] = useList("posts");
  const submit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const file = form.elements.image.files[0];
    try {
      await api("posts", "POST", {
        text: form.elements.text.value,
        image: file ? await readImage(file) : "",
      });
      form.reset();
      load();
    } catch (err) {
      fail(err);
    }
  };
  return (
    <>
      <form className="panel stack" onSubmit={submit}>
        <textarea
          name="text"
          rows="3"
          maxLength="2000"
          placeholder="Write something for everyone"
          required
        />
        <input
          type="file"
          name="image"
          accept="image/png,image/jpeg,image/webp"
          aria-label="Image"
        />
        <button className="primary">Publish</button>
      </form>
      {posts.map((p) => (
        <article className="panel" key={p.id}>
          <strong>{p.author}</strong>{" "}
          <small className="muted">
            {new Date(p.createdAt).toLocaleString()}
          </small>
          <p>{p.text}</p>
          {p.image && (
            <img
              className="photo"
              src={p.image}
              alt={`Posted by ${p.author}`}
            />
          )}
          {(p.userId === me.id || me.role === "admin") && (
            <button
              className="link"
              onClick={() =>
                api(`posts/${p.id}`, "DELETE").then(load).catch(fail)
              }
            >
              Delete
            </button>
          )}
        </article>
      ))}
    </>
  );
}

export function Profile({ me, setMe, logout }) {
  const [image, setImage] = useState(me.image);
  const submit = (e) => {
    e.preventDefault();
    api("me", "PUT", { ...Object.fromEntries(new FormData(e.target)), image })
      .then((user) => {
        setMe(user);
        window.alert("Profile saved");
      })
      .catch(fail);
  };
  const deactivate = () =>
    window.confirm(
      "Deactivate your account? You will not be able to log in.",
    ) && api("me", "DELETE").then(logout).catch(fail);
  return (
    <form className="panel stack" onSubmit={submit}>
      <Avatar src={image} />
      <label>
        Profile image{" "}
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={(e) =>
            e.target.files[0] &&
            readImage(e.target.files[0]).then(setImage).catch(fail)
          }
        />
      </label>
      {[
        ["name", "text"],
        ["email", "email"],
        ["age", "number"],
        ["weight", "number"],
        ["height", "number"],
      ].map(([k, type]) => (
        <label key={k}>
          {k} <input name={k} type={type} step="any" defaultValue={me[k]} />
        </label>
      ))}
      <label>
        New password{" "}
        <input
          name="password"
          type="password"
          minLength="8"
          autoComplete="new-password"
        />
      </label>
      <button className="primary">Save profile</button>
      {me.role !== "admin" && (
        <button type="button" onClick={deactivate}>
          Deactivate account
        </button>
      )}
    </form>
  );
}

export function Users({ me }) {
  const [users, load] = useList("users");
  const cols = ["id", "name", "email", "age", "weight", "height"];
  return (
    <div className="panel scroll">
      <table>
        <thead>
          <tr>
            <th>Image</th>
            {cols.map((c) => (
              <th key={c}>{c}</th>
            ))}
            <th />
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>
                <Avatar src={u.image} />
              </td>
              {cols.map((c) => (
                <td key={c}>{u[c]}</td>
              ))}
              <td>
                {u.id !== me.id && (
                  <button
                    className="link"
                    onClick={() =>
                      window.confirm(`Remove ${u.name}?`) &&
                      api(`users/${u.id}`, "DELETE").then(load).catch(fail)
                    }
                  >
                    Remove
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
