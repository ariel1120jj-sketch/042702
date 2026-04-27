// Copyright (c) 2018 ml5
// https://opensource.org/licenses/MIT

let video;
let poseNet;
let poses = [];
let modelLoaded = false;

function setup() {
  // 設定畫布大小，針對手機進行適配 (4:3 比例)
  let canvasWidth = windowWidth < 640 ? windowWidth : 640;
  let canvasHeight = (canvasWidth * 4) / 3; 
  let canvas = createCanvas(canvasWidth, canvasHeight);
  
  // 將畫布放到特定的 HTML div 中（為了方便 CSS 置中）
  canvas.parent('canvas-container');

  // 手機專用設定：指定使用前置鏡頭 (user)
  let constraints = {
    video: {
      facingMode: "user" // 切換為前置鏡頭
    },
    audio: false
  };

  // 啟動攝影機
  video = createCapture(constraints, function(stream) {
    console.log("前置鏡頭已啟動");
  });
  
  video.size(width, height);

  // 初始化 PoseNet 模型
  poseNet = ml5.poseNet(video, modelReady);
  
  // 設定監聽：當偵測到姿勢時，更新 poses 陣列
  poseNet.on('pose', function(results) {
    poses = results;
  });

  // 隱藏原始的 HTML 影片元件
  video.hide();
}

function modelReady() {
  modelLoaded = true;
  console.log("PoseNet 模型準備就緒！");
  let status = select('#status');
  if (status) status.html('模型載入完成！請對準鏡頭');
}

function draw() {
  // --- 開始鏡像翻轉處理 ---
  push(); // 儲存當前的繪圖狀態
  
  // 將座標系統移到畫布右側，然後水平翻轉
  translate(width, 0);
  scale(-1, 1); // 水平翻轉 (-1, 1)

  // 繪製攝影機畫面 (此時畫面已翻轉)
  image(video, 0, 0, width, height);

  // 只有當模型載入後才繪製骨架，避免白點出現在黑畫面上
  if (modelLoaded && poses.length > 0) {
    drawKeypoints();
    drawSkeleton();
  }
  
  pop(); // 恢復原本的繪圖狀態，避免影響其他繪圖元件
  // --- 結束鏡像翻轉處理 ---
}

// 繪製關節點 (綠點)
function drawKeypoints() {
  // 此處不需要再手動翻轉座標，因為 draw() 裡的 scale(-1, 1) 已經翻轉了整個座標系
  for (let i = 0; i < poses.length; i++) {
    let pose = poses[i].pose;
    for (let j = 0; j < pose.keypoints.length; j++) {
      let keypoint = pose.keypoints[j];
      // 只有當偵測信心值高於 0.2 時才畫出來
      if (keypoint.score > 0.2) {
        fill(0, 255, 0); 
        noStroke();
        ellipse(keypoint.position.x, keypoint.position.y, 10, 10);
      }
    }
  }
}

// 繪製骨架線段 (綠線)
function drawSkeleton() {
  for (let i = 0; i < poses.length; i++) {
    let skeleton = poses[i].skeleton;
    for (let j = 0; j < skeleton.length; j++) {
      let partA = skeleton[j][0];
      let partB = skeleton[j][1];
      stroke(0, 255, 0);
      strokeWeight(3);
      line(partA.position.x, partA.position.y, partB.position.x, partB.position.y);
    }
  }
}

// 視窗大小改變時自動調整
function windowResized() {
  let canvasWidth = windowWidth < 640 ? windowWidth : 640;
  let canvasHeight = (canvasWidth * 4) / 3;
  resizeCanvas(canvasWidth, canvasHeight);
}