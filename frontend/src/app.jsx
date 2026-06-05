import AudioRecorder from "./components/recorder/AudioRecorder";

function App() {
  return (
    <div style={{ padding: "20px" }}>
      <h1>AI Medical Voice Assistant</h1>
      <AudioRecorder onUploadComplete={(data) => console.log(data)} />
    </div>
  );
}

export default App;