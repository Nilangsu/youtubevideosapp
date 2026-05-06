import { useEffect, useState } from 'react'
import likeIcon from './assets/like.png'
import commentIcon from './assets/chat.png'
import viewIcon from './assets/eye.png'
import './App.css'
import videoIcon from './assets/videoIcon.png'

function App() {
  const [videos, setVideo] = useState([])
  const [page,setPage] = useState(1)
  const [status,setStatus]=useState('idle')
  const [showButton, setShowButton] = useState(true);

  const load=()=>{
    setPage(prev => prev + 1)
  }

  const formatNumber = (num) => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1).replace(".0", "") + "K";
    }
    return num;
  };

  function formatDuration(duration) {
    const match = duration.match(/PT(\d+H)?(\d+M)?(\d+S)?/);

    const hours = match[1] ? parseInt(match[1]) : 0;
    const minutes = match[2] ? parseInt(match[2]) : 0;
    const seconds = match[3] ? parseInt(match[3]) : 0;

    if (hours > 0) {
      return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    }

    return `${minutes}:${String(seconds).padStart(2, "0")}`;
  }

  const timeAgo=(dateString) => {
    const now = new Date();
    const past = new Date(dateString);
    const diff = (now - past) / 1000; // seconds

    const years = Math.floor(diff / (60 * 60 * 24 * 365));
    const months = Math.floor(diff / (60 * 60 * 24 * 30));
    const days = Math.floor(diff / (60 * 60 * 24));
    const hours = Math.floor(diff / (60 * 60));
    const minutes = Math.floor(diff / 60);

    if (years > 0) return years + "y ago";
    if (months > 0) return months + "m ago";
    if (days > 0) return days + "d ago";
    if (hours > 0) return hours + "h ago";
    if (minutes > 0) return minutes + "min ago";
    return "just now";
  }

  useEffect(()=>{
    async function loadVideos(){
      const url=`https://api.freeapi.app/api/v1/public/youtube/videos?page=${page}`
      const options = {method: 'GET', headers: {accept: 'application/json'}};
      
      try {
        setStatus('loading');

        const response = await fetch(url,options)
        const data = await response.json();
        
        if(page>=10){
          setShowButton(false)
        }

        if(data?.data?.data){
          setVideo(prev=>[...prev,...data.data.data])
          setStatus('success')
          
        }else{
          setStatus('error')
        }

      } catch (error) {
        console.log(error)
      }
    }

    loadVideos();

  },[page]);

  if (status === "loading") {
    return <p style={{ textAlign: "center" }}>Loading Videos...</p>;
  }
  return (
    <div className="app-shell">
      <div className='hero'>
        <img src={videoIcon}/>
        <h2>Youtube Videos</h2>
      </div>
      
      <div className="card-grid">
        {videos.map((item,index)=>(
        
        
        <div 
          key={index}
          className="card"
          onClick={() => window.open(`https://www.youtube.com/watch?v=${item.items.id}`,"_blank")}
        >
            <div className="thumbnail">
              <img src={item.items?.snippet?.thumbnails?.high?.url}></img>
              <p>{formatDuration(item.items.contentDetails.duration)}</p>
            </div>
            
            <div className="titles">
              <p>{item.items.snippet.title}</p>
              <a href={`https://www.youtube.com/channel/${item.items.snippet.channelId}`} target="_blank">{item.items.snippet.channelTitle}</a>
            </div>


            <div className="statistics">
              <div className="likes">
                <img src={likeIcon}></img>
                <p>{formatNumber(Number(item.items.statistics.likeCount))}</p>
              </div>
              <div className="views">
                <img src={viewIcon}></img>
                <p>{formatNumber(Number(item.items.statistics.viewCount))}</p>
              </div>
              <div className="comments">
                <img src={commentIcon}></img>
                <p>{formatNumber(Number(item.items.statistics.commentCount))}</p>
              </div>
              <p>{timeAgo(item.items.snippet.publishedAt)}</p>
            </div>

            

            
        </div>
        )
        )}
      </div>

      <div className="loader">
        {showButton&&(<button className="load-more" onClick={load}>
          Load More
        </button>
        )}
      </div>

    </div>
  )
}

export default App
