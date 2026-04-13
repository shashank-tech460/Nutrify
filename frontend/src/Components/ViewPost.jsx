import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import Header from './Header'

const ViewPost = () => {
  const { postId } = useParams(); // Get postId from URL parameters
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await axios.get(`http://localhost:8000/posts/${postId}`);
        if (response.status === 200) {
          setPost(response.data);
        } else {
          setError('Failed to fetch post');
        }
      } catch (error) {
        console.error('Error fetching post:', error);
        setError('Error fetching post');
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [postId]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>{error}</div>;

  return (
    <section style={{ padding: '20px', maxWidth: '900px', margin: '0 auto' }}>
      <Header />
      <div
        className="view-post-container"
        style={{
          display: 'flex',
          flexDirection: 'row',
          gap: '20px',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
        }}
      >
        {post.image && (
          <img
            id="img-float"
            src={`data:image/jpeg;base64,${post.image}`}
            alt={post.title}
            style={{
              maxWidth: '400px',
              width: '100%',
              borderRadius: '8px',
              objectFit: 'cover',
              boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
              flexShrink: 0,
            }}
          />
        )}
        <div
          className="post-content"
          style={{ flex: '1', minWidth: '250px' }}
        >
          <h1 style={{ marginBottom: '15px', fontSize: '2rem' }}>{post.title}</h1>
          <p style={{ fontSize: '1.1rem', lineHeight: '1.6', color: '#333' }}>{post.content}</p>
          <p style={{ marginTop: '20px', color: '#555', fontStyle: 'italic' }}>
            <strong>Posted on:</strong> {new Date(post.createdAt).toLocaleDateString()}
          </p>
        </div>
      </div>
    </section>
  );
};

export default ViewPost;
