import React, { useEffect, useState } from "react";
import "./InstagramQuoteApp.css";

const InstagramQuoteApp = () => {
  const [postsByCategory, setPostsByCategory] = useState({});
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [currentPost, setCurrentPost] = useState(null);
  const [copiedField, setCopiedField] = useState("");

  useEffect(() => {
    fetch("/quotes.json")
      .then((res) => res.json())
      .then((data) => {
        const grouped = data.reduce((acc, post) => {
          const cat = post.category.trim();
          if (!acc[cat]) acc[cat] = [];
          acc[cat].push(post);
          return acc;
        }, {});
        setPostsByCategory(grouped);
        setCategories(Object.keys(grouped));
      })
      .catch((err) => console.error("Error loading quotes:", err));
  }, []);

  const generatePost = () => {
    if (!selectedCategory) return;
    const categoryPosts = postsByCategory[selectedCategory];
    if (categoryPosts && categoryPosts.length > 0) {
      const randomPost =
        categoryPosts[Math.floor(Math.random() * categoryPosts.length)];
      setCurrentPost(randomPost);
    }
  };

  const copyToClipboard = (text, field) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedField(field);
      setTimeout(() => setCopiedField(""), 2000);
    });
  };

  return (
    <div className="iqapp-container">
      <div className="iqapp-card">
        <h1 className="iqapp-title">Instagram Quote Generator</h1>

        <select
          className="iqapp-dropdown"
          value={selectedCategory}
          onChange={(e) => {
            setSelectedCategory(e.target.value);
            setCurrentPost(null);
          }}
        >
          <option value="">Select Category</option>
          {categories.map((cat, idx) => (
            <option key={idx} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <button className="iqapp-btn" onClick={generatePost}>
          Generate Post
        </button>

        {currentPost && (
          <div className="iqapp-post-container">
            {["quote", "hashtags", "alt_text", "caption"].map((field) => (
              <div key={field} className="iqapp-post-field">
                <strong>
                  {field === "quote"
                    ? "Quote"
                    : field === "hashtags"
                    ? "Hashtags"
                    : field === "alt_text"
                    ? "Alt Text"
                    : "Caption"}
                  :
                </strong>
                <p>{currentPost[field]}</p>
                <button
                  className="iqapp-copy-btn"
                  onClick={() => copyToClipboard(currentPost[field], field)}
                >
                  {copiedField === field ? "Copied!" : "Copy"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default InstagramQuoteApp;