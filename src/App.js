import React, { useEffect, useState } from "react";
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL;

function App() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/blogs?populate=*`);

        console.log("RAW STRAPI RESPONSE:", res.data);

        // Strapi returns { data: [ ... ] }
        const list = Array.isArray(res.data.data) ? res.data.data : [];

        // Fix structure so posts always contain expected fields
        const cleaned = list.map((item) => {
          return {
            id: item.id,
            title: item.title || item.attributes?.title || "Untitled",
            slug: item.slug || item.attributes?.slug || "no-slug",
            content:
              item.content ||
              item.attributes?.content ||
              [],
            createdAt:
              item.createdAt ||
              item.attributes?.createdAt ||
              null,
            coverImage:
              item.coverImage ||
              item.attributes?.coverImage ||
              null,
          };
        });

        console.log("CLEANED POSTS:", cleaned);

        setPosts(cleaned);
      } catch (err) {
        console.error("ERROR FETCHING POSTS:", err);
        setError("Failed to load posts from Strapi");
      } finally {
        setLoading(false);
      }
    };

    if (!API_URL) {
      setError("REACT_APP_API_URL is not set");
      setLoading(false);
      return;
    }

    fetchPosts();
  }, []);

  if (loading) return <p style={{ padding: "2rem" }}>Loading posts...</p>;
  if (error) return <p style={{ padding: "2rem", color: "red" }}>{error}</p>;

  return (
    <div style={{ maxWidth: "800px", margin: "0 auto", padding: "2rem" }}>
      <h1>My Jamstack Blog (React + Strapi)</h1>

      {posts.length === 0 && <p>No posts found.</p>}

      {posts.map((post) => (
        <article
          key={post.id}
          style={{
            marginBottom: "2rem",
            borderBottom: "1px solid #ddd",
            paddingBottom: "1rem",
          }}
        >
          <h2>{post.title}</h2>

          <p>
            <small>
              Slug: {post.slug} |{" "}
              Created:{" "}
              {post.createdAt
                ? new Date(post.createdAt).toLocaleString()
                : "Unknown"}
            </small>
          </p>

          {/* Image (if exists) */}
          {post.coverImage?.url && (
            <img
              src={`${API_URL}${post.coverImage.url}`}
              alt={post.title}
              style={{ maxWidth: "100%", marginBottom: "1rem" }}
            />
          )}

          {/* Rich text content */}
          {Array.isArray(post.content) &&
            post.content.map((block, i) => (
              <p key={i}>{block.children?.[0]?.text || ""}</p>
            ))}
        </article>
      ))}
    </div>
  );
}

export default App;
