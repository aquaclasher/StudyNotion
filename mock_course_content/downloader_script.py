import os
import yt_dlp

def download_and_trim_playlist(playlist_url, output_dir="mock_videos", max_size_mb=90):
    if not os.path.exists(output_dir):
        os.makedirs(output_dir)

    # yt-dlp configurations
    ydl_opts = {
        # 'best' gets a pre-merged single file (usually 720p/360p mp4), making trimming easy
        'format': 'best[ext=mp4]/best', 
        'outtmpl': os.path.join(output_dir, '%(title)s.%(ext)s'),
        'noplaylist': False,  # Ensure it processes the full playlist
        'ignoreerrors': True,  # Keep going if one video has issues
        'playlistend': 5,  # <--- Limits the number of Videos downloadable
    }

    print(f"🌀 Fetching playlist data from: {playlist_url}\n")
    
    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        # Extract playlist metadata
        playlist_dict = ydl.extract_info(playlist_url, download=False)
        
        if not playlist_dict or 'entries' not in playlist_dict:
            print("❌ Could not extract playlist info.")
            return []

        extracted_data = []

        for entry in playlist_dict['entries']:
            if not entry:
                continue
                
            video_title = entry.get('title')
            video_url = entry.get('webpage_url')
            thumbnail = entry.get('thumbnail')
            description = entry.get('description', '')[:150] + "..." # Truncated for DB entry
            
            print(f"Processing: {video_title}")
            
            # Download the video directly
            try:
                info_dict = ydl.extract_info(video_url, download=True)
                downloaded_file = ydl.prepare_filename(info_dict)
                
                # Double check extension matching
                if not os.path.exists(downloaded_file):
                    # Fallback in case extension shifted during download process
                    base, _ = os.path.splitext(downloaded_file)
                    downloaded_file = base + ".mp4"

                if os.path.exists(downloaded_file):
                    file_size_mb = os.path.getsize(downloaded_file) / (1024 * 1024)
                    print(f"   Initial Size: {file_size_mb:.2f} MB")

                    # If file size breaks our 90MB threshold, we trim it using ffmpeg via yt-dlp arguments
                    if file_size_mb > max_size_mb:
                        print(f"   ⚠️ Exceeds {max_size_mb}MB. Trimming to a 45-second preview snippet...")
                        trimmed_file = os.path.join(output_dir, f"trimmed_{os.path.basename(downloaded_file)}")
                        
                        # Use ffmpeg command to slice the first 45 seconds cleanly without re-encoding data heavily
                        ffmpeg_cmd = f'ffmpeg -y -ss 00:00:00 -i "{downloaded_file}" -to 00:00:45 -c copy "{trimmed_file}"'
                        
                        # Execute trim
                        exit_code = os.system(f'{ffmpeg_cmd} >newline.txt 2>&1') # silences outputs
                        
                        if exit_code == 0 and os.path.exists(trimmed_file):
                            os.remove(downloaded_file) # Delete bulky original
                            downloaded_file = trimmed_file
                            print(f"   ✅ Successfully trimmed! New size: {os.path.getsize(downloaded_file) / (1024*1024):.2f} MB")
                        else:
                            print("   ❌ Trimming failed, keeping original or checking formats.")

                    # This dict holds everything your full-stack app database needs!
                    video_metadata = {
                        "title": video_title,
                        "description": description,
                        "thumbnail_url": thumbnail,
                        "youtube_url": video_url,
                        "local_video_path": os.path.abspath(downloaded_file)
                    }
                    extracted_data.append(video_metadata)
                    print(f"   🚀 Added entry to ready-queue.\n")
                    
            except Exception as e:
                print(f"   ❌ Failed to process video: {e}\n")
                
        return extracted_data

if __name__ == "__main__":
    # Replace with your target YouTube playlist URL
    PLAYLIST_URL = "https://youtube.com/playlist?list=PLu0W_9lII9ahIappRPN0MCAgtOu3lQjQi&si=fdIaW-pWTltpLjjW" 
    PLAYLIST_URL =  input("Please Enter the Link: ") or "https://youtube.com/playlist?list=PLu0W_9lII9ahIappRPN0MCAgtOu3lQjQi&si=fdIaW-pWTltpLjjW"

    results = download_and_trim_playlist(PLAYLIST_URL)
    
    # Showcase what we can write/send to our Localhost API
    print("\n--- Payload Ready for your Localhost Database ---")
    import json
    print(json.dumps(results[:2], indent=4)) # Prints the first 2 metadata payloads as a sample