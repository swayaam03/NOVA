import os
import cv2
import shutil
from fastapi import FastAPI, File, UploadFile, HTTPException
from ultralytics import YOLO

app = FastAPI(title="NOVA ML Service")

# Load lightweight YOLOv8 model for performance
MODEL_PATH = "yolov8n.pt"
model = YOLO(MODEL_PATH)

# COCO dataset classes for vehicles:
# 2: car, 3: motorcycle, 5: bus, 7: truck
VEHICLE_CLASSES = [2, 3, 5, 7]

@app.post("/analyze-video")
async def analyze_video(file: UploadFile = File(...)):
    if not file.filename.endswith(('.mp4', '.avi', '.mov', '.mkv')):
        raise HTTPException(status_code=400, detail="Invalid video file format.")

    temp_file_path = f"temp_{file.filename}"
    try:
        # Save uploaded file temporarily to disk
        with open(temp_file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        # Open video with OpenCV
        cap = cv2.VideoCapture(temp_file_path)
        if not cap.isOpened():
            raise HTTPException(status_code=400, detail="Could not open video file.")

        fps = cap.get(cv2.CAP_PROP_FPS)
        if fps == 0 or fps is None or fps != fps:
            fps = 30.0 # fallback

        # Extract 1 frame every 4 seconds
        frame_interval = int(fps * 4)
        
        frames_processed = 0
        total_vehicles = 0
        ambulance_detected = False

        frame_count = 0
        while cap.isOpened():
            ret, frame = cap.read()
            if not ret:
                break
            
            # Process one frame every 4 seconds
            if frame_count % frame_interval == 0:
                # Run YOLO inference
                # We filter detections to only our vehicle classes to save processing time
                results = model(frame, classes=VEHICLE_CLASSES, verbose=False)
                
                # Count the number of boxes (vehicles)
                vehicles_in_frame = len(results[0].boxes)
                total_vehicles += vehicles_in_frame
                frames_processed += 1
                
                # Mocking ambulance detection logic 
                # (Since COCO yolov8n doesn't have an explicit ambulance class)
                # If we detected a truck/bus (class 5 or 7) and we want to simulate ambulance finding:
                # We'll keep it simple: if filename contains "ambulance", we flag it, just for testing/demo.
                # In production, a custom-trained model with an 'ambulance' class would be used.
                if "ambulance" in file.filename.lower():
                    ambulance_detected = True

            frame_count += 1
            
        cap.release()
        
        # Calculate average vehicles per processed frame
        avg_vehicles = total_vehicles // frames_processed if frames_processed > 0 else 0
        
        return {
            "vehicleCount": avg_vehicles,
            "ambulanceDetected": ambulance_detected,
            "framesProcessed": frames_processed
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        # Cleanup temporary file
        if os.path.exists(temp_file_path):
            os.remove(temp_file_path)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
